import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/titan-one";
import "@fontsource-variable/lexend";
import "./index.css";
import { BrowserRouter } from "react-router";
import { SeguimientoProvider } from "./contexto/Seguimiento";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <SeguimientoProvider>
        <App />
      </SeguimientoProvider>
    </BrowserRouter>
  </React.StrictMode>
);
