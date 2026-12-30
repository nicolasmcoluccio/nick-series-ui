import { useEffect, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";

/** Mantiene la búsqueda en la dirección (/?q=lost), para poder compartirla y volver a ella. */
export function useBusquedaUrl() {
  const { pathname, search, key } = useLocation();
  const navegar = useNavigate();
  const tipo = useNavigationType();
  const enInicio = pathname === "/";
  const enUrl = new URLSearchParams(search).get("q") ?? "";
  const [busqueda, setBusqueda] = useState(enInicio ? enUrl : "");

  // Solo se lee la dirección al ir hacia atrás o adelante. Al escribir manda el campo de texto,
  // porque la dirección se actualiza después y pisaría letras.
  useEffect(() => {
    if (tipo === "POP" && enInicio) setBusqueda(enUrl);
  }, [key]);

  const buscar = (texto: string) => {
    setBusqueda(texto);
    navegar({ pathname: "/", search: texto.trim() ? `?${new URLSearchParams({ q: texto })}` : "" }, { replace: enInicio });
    document.documentElement.scrollTop = 0;
  };

  // En las otras páginas el campo arranca vacío, aunque se haya llegado desde una búsqueda.
  return { busqueda: enInicio ? busqueda : "", buscar };
}
