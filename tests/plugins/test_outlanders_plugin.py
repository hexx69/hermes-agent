import json

import httpx

from plugins.outlanders import (
    _check_outlanders_available,
    _handle_outlanders_suppliers,
)


def test_outlanders_available_requires_key_and_base_url(monkeypatch):
    monkeypatch.delenv("OUTLANDERS_API_KEY", raising=False)
    monkeypatch.delenv("OUTLANDERS_API_BASE_URL", raising=False)
    assert _check_outlanders_available() is False

    monkeypatch.setenv("OUTLANDERS_API_KEY", "key")
    monkeypatch.setenv("OUTLANDERS_API_BASE_URL", "https://api.example.test")
    assert _check_outlanders_available() is True


def test_list_suppliers_calls_configured_endpoint(monkeypatch):
    captured = {}

    def fake_get(url, headers=None, params=None, timeout=None):
        captured.update(
            {
                "url": url,
                "headers": headers,
                "params": params,
                "timeout": timeout,
            }
        )
        request = httpx.Request("GET", url, params=params)
        return httpx.Response(200, json={"suppliers": [{"id": "sup_1"}]}, request=request)

    monkeypatch.setenv("OUTLANDERS_API_KEY", "secret")
    monkeypatch.setenv("OUTLANDERS_API_BASE_URL", "https://outlanders.example/v1/")
    monkeypatch.setattr("plugins.outlanders.httpx.get", fake_get)

    result = json.loads(_handle_outlanders_suppliers({"action": "list", "limit": 10}))

    assert result["success"] is True
    assert result["data"] == {"suppliers": [{"id": "sup_1"}]}
    assert captured["url"] == "https://outlanders.example/v1/suppliers"
    assert captured["headers"]["Authorization"] == "Bearer secret"
    assert captured["params"] == {"limit": 10}
    assert captured["timeout"] == 30.0


def test_search_requires_query(monkeypatch):
    monkeypatch.setenv("OUTLANDERS_API_KEY", "secret")
    monkeypatch.setenv("OUTLANDERS_API_BASE_URL", "https://outlanders.example")

    result = json.loads(_handle_outlanders_suppliers({"action": "search"}))

    assert result == {
        "success": False,
        "error": "query is required for action=search.",
    }


def test_get_supplier_uses_supplier_id_and_custom_path(monkeypatch):
    captured = {}

    def fake_get(url, headers=None, params=None, timeout=None):
        captured["url"] = url
        request = httpx.Request("GET", url)
        return httpx.Response(200, json={"id": "abc"}, request=request)

    monkeypatch.setenv("OUTLANDERS_API_KEY", "secret")
    monkeypatch.setenv("OUTLANDERS_API_BASE_URL", "https://outlanders.example/api")
    monkeypatch.setenv("OUTLANDERS_SUPPLIERS_PATH", "/v2/vendors")
    monkeypatch.setattr("plugins.outlanders.httpx.get", fake_get)

    result = json.loads(
        _handle_outlanders_suppliers({"action": "get", "supplier_id": "abc"})
    )

    assert result["success"] is True
    assert result["data"] == {"id": "abc"}
    assert captured["url"] == "https://outlanders.example/api/v2/vendors/abc"
