"""Outlanders suppliers API plugin.

The public contract for the Outlanders API is not part of this repository, so
the tool keeps the surface deliberately small and configurable:

* ``OUTLANDERS_API_BASE_URL`` points at the tenant/API host.
* ``OUTLANDERS_API_KEY`` is sent as a bearer token.
* ``OUTLANDERS_SUPPLIERS_PATH`` can override the default ``/suppliers`` path.

Handlers return JSON strings because Hermes tools are dispatched through the
shared registry.
"""

from __future__ import annotations

import json
import os
from typing import Any
from urllib.parse import urlencode

import httpx


DEFAULT_SUPPLIERS_PATH = "/suppliers"
TIMEOUT_SECONDS = 30.0


OUTLANDERS_SUPPLIERS_SCHEMA = {
    "name": "outlanders_suppliers",
    "description": (
        "List, search, or fetch suppliers through the configured Outlanders "
        "API connection."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "action": {
                "type": "string",
                "enum": ["list", "search", "get"],
                "description": "Supplier operation to perform.",
                "default": "list",
            },
            "supplier_id": {
                "type": "string",
                "description": "Supplier identifier. Required for action=get.",
            },
            "query": {
                "type": "string",
                "description": "Search text. Used for action=search.",
            },
            "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 100,
                "description": "Maximum suppliers to request.",
                "default": 25,
            },
            "cursor": {
                "type": "string",
                "description": "Pagination cursor from a previous response.",
            },
            "extra_params": {
                "type": "object",
                "additionalProperties": {
                    "type": ["string", "number", "boolean"],
                },
                "description": (
                    "Additional query parameters accepted by the Outlanders "
                    "suppliers endpoint."
                ),
            },
        },
        "additionalProperties": False,
    },
}


def _json(data: dict[str, Any]) -> str:
    return json.dumps(data, ensure_ascii=False)


def _check_outlanders_available() -> bool:
    return bool(_api_key() and _base_url())


def _api_key() -> str:
    return os.getenv("OUTLANDERS_API_KEY", "").strip()


def _base_url() -> str:
    return os.getenv("OUTLANDERS_API_BASE_URL", "").strip().rstrip("/")


def _suppliers_path() -> str:
    path = os.getenv("OUTLANDERS_SUPPLIERS_PATH", DEFAULT_SUPPLIERS_PATH).strip()
    if not path:
        path = DEFAULT_SUPPLIERS_PATH
    return path if path.startswith("/") else f"/{path}"


def _headers() -> dict[str, str]:
    return {
        "Authorization": f"Bearer {_api_key()}",
        "Accept": "application/json",
        "User-Agent": "hermes-agent-outlanders/0.1",
    }


def _coerce_limit(value: Any) -> int:
    try:
        limit = int(value)
    except (TypeError, ValueError):
        return 25
    return min(max(limit, 1), 100)


def _clean_params(params: dict[str, Any]) -> dict[str, Any]:
    return {key: value for key, value in params.items() if value not in (None, "")}


def _endpoint(action: str, supplier_id: str = "") -> str:
    base = f"{_base_url()}{_suppliers_path()}"
    if action == "get":
        return f"{base.rstrip('/')}/{supplier_id}"
    return base


def _request(
    action: str,
    supplier_id: str = "",
    params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if not _api_key():
        return {"success": False, "error": "OUTLANDERS_API_KEY is not configured."}
    if not _base_url():
        return {
            "success": False,
            "error": "OUTLANDERS_API_BASE_URL is not configured.",
        }

    url = _endpoint(action, supplier_id=supplier_id)
    try:
        response = httpx.get(
            url,
            headers=_headers(),
            params=_clean_params(params or {}),
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        body = exc.response.text[:2000] if exc.response is not None else ""
        status_code = exc.response.status_code if exc.response is not None else "unknown"
        return {
            "success": False,
            "error": f"Outlanders API returned HTTP {status_code}.",
            "body": body,
        }
    except httpx.HTTPError as exc:
        return {"success": False, "error": f"Outlanders API request failed: {exc}"}

    try:
        data: Any = response.json()
    except ValueError:
        data = response.text

    return {
        "success": True,
        "action": action,
        "url": str(response.request.url),
        "data": data,
    }


def _handle_outlanders_suppliers(args: dict[str, Any], **_: Any) -> str:
    action = (args.get("action") or "list").strip().lower()
    if action not in {"list", "search", "get"}:
        return _json({"success": False, "error": f"Unsupported action: {action}"})

    supplier_id = str(args.get("supplier_id") or "").strip()
    if action == "get" and not supplier_id:
        return _json(
            {"success": False, "error": "supplier_id is required for action=get."}
        )

    params: dict[str, Any] = {}
    if action in {"list", "search"}:
        params["limit"] = _coerce_limit(args.get("limit", 25))
        params["cursor"] = args.get("cursor")
        if action == "search":
            query = str(args.get("query") or "").strip()
            if not query:
                return _json(
                    {"success": False, "error": "query is required for action=search."}
                )
            params["q"] = query

    extra_params = args.get("extra_params") or {}
    if isinstance(extra_params, dict):
        params.update(extra_params)

    result = _request(action, supplier_id=supplier_id, params=params)
    if result.get("success") and action in {"list", "search"}:
        result["query_string"] = urlencode(_clean_params(params))
    return _json(result)


def register(ctx) -> None:
    ctx.register_tool(
        name="outlanders_suppliers",
        toolset="outlanders",
        schema=OUTLANDERS_SUPPLIERS_SCHEMA,
        handler=_handle_outlanders_suppliers,
        check_fn=_check_outlanders_available,
        requires_env=["OUTLANDERS_API_KEY", "OUTLANDERS_API_BASE_URL"],
        description=OUTLANDERS_SUPPLIERS_SCHEMA["description"],
    )
