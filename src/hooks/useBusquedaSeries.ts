import { useEffect, useState } from "react";
import { buscarSeries } from "../api/tvmaze";
import type { Serie } from "../types";

export const DEMORA_BUSQUEDA_MS = 300;

export type EstadoBusqueda = "inactiva" | "cargando" | "lista" | "error";

const SIN_SERIES: Serie[] = [];

/** Busca cuando se deja de escribir y descarta las respuestas de búsquedas anteriores. */
export function useBusquedaSeries(busqueda: string) {
  const [series, setSeries] = useState<Serie[]>(SIN_SERIES);
  const [estado, setEstado] = useState<EstadoBusqueda>("inactiva");
  const [intento, setIntento] = useState(0);
  const termino = busqueda.trim();

  useEffect(() => {
    if (!termino) {
      setSeries(SIN_SERIES);
      setEstado("inactiva");
      return;
    }

    const controlador = new AbortController();
    setEstado("cargando");

    const temporizador = setTimeout(async () => {
      try {
        const encontradas = await buscarSeries(termino, controlador.signal);
        if (controlador.signal.aborted) return;
        setSeries(encontradas);
        setEstado("lista");
      } catch (error) {
        if (controlador.signal.aborted) return;
        console.error(error);
        setSeries(SIN_SERIES);
        setEstado("error");
      }
    }, DEMORA_BUSQUEDA_MS);

    return () => {
      clearTimeout(temporizador);
      controlador.abort();
    };
  }, [termino, intento]);

  return { series, estado, reintentar: () => setIntento((actual) => actual + 1) };
}
