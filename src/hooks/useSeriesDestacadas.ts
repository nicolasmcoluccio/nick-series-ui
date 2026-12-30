import { useEffect, useState } from "react";
import { traerSeriesDestacadas } from "../api/tvmaze";
import type { Serie } from "../types";
import type { EstadoBusqueda } from "./useBusquedaSeries";

/** Trae una sola vez las series que se muestran antes de buscar. */
export function useSeriesDestacadas() {
  const [series, setSeries] = useState<Serie[]>([]);
  const [estado, setEstado] = useState<EstadoBusqueda>("cargando");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();
    setEstado("cargando");

    traerSeriesDestacadas(controlador.signal)
      .then((destacadas) => {
        if (controlador.signal.aborted) return;
        setSeries(destacadas);
        setEstado("lista");
      })
      .catch((error) => {
        if (controlador.signal.aborted) return;
        console.error(error);
        setEstado("error");
      });

    return () => controlador.abort();
  }, [intento]);

  return { series, estado, reintentar: () => setIntento((actual) => actual + 1) };
}
