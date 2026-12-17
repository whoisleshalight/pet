import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./styles/index.scss";
import { App } from "./app/App";

window.history.scrollRestoration = "manual";
window.scrollTo({ top: 0, left: 0, behavior: "instant" });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
