import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import VHireLanding from "./VHireLanding";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <VHireLanding />
  </StrictMode>,
);
