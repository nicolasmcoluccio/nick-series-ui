import { useEffect, useState } from "react";

export type Tema = "dia" | "noche";

const CLAVE = "tema";
const COLOR_NAVEGADOR: Record<Tema, string> = { dia: "#7fbf1f", noche: "#37700f" };

/** El tema inicial lo define el script de index.html, antes de que cargue la app. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(() => (document.documentElement.dataset.tema === "noche" ? "noche" : "dia"));

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLOR_NAVEGADOR[tema]);
  }, [tema]);

  // Mientras no se elija uno a mano, acompaña los cambios del sistema.
  useEffect(() => {
    const sistema = window.matchMedia("(prefers-color-scheme: dark)");
    const seguirSistema = () => {
      if (!localStorage.getItem(CLAVE)) setTema(sistema.matches ? "noche" : "dia");
    };
    sistema.addEventListener("change", seguirSistema);
    return () => sistema.removeEventListener("change", seguirSistema);
  }, []);

  const alternarTema = () => {
    const nuevo = tema === "noche" ? "dia" : "noche";
    localStorage.setItem(CLAVE, nuevo);
    setTema(nuevo);
  };

  return { tema, alternarTema };
}
