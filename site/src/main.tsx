import "./static-base";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { loadClapyFonts } from "../../src/system/fonts";
import { App } from "./App";
import "./styles.css";

loadClapyFonts();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
