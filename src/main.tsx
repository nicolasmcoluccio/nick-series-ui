import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/titan-one";
import "@fontsource-variable/lexend";
import "./index.css";
import { BrowserRouter } from "react-router";
import { SesionProvider } from "./contexto/Sesion";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <App />
      </SesionProvider>
    </BrowserRouter>
  </React.StrictMode>
);
