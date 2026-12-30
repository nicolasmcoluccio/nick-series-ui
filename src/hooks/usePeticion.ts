import { useEffect, useRef, useState } from "react";
import { ErrorApi } from "../api/series";

export type EstadoPeticion = "cargando" | "lista" | "error" | "inexistente";

/** Hace el pedido al montar y cada vez que cambia la clave. Descarta las respuestas que ya no sirven. */
export function usePeticion<T>(clave: string | number, pedir: (signal: AbortSignal) => Promise<T>) {
  const [resultado, setResultado] = useState<{ clave: string | number; datos: T | null; estado: EstadoPeticion }>({ clave, datos: null, estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const pedirActual = useRef(pedir);
  pedirActual.current = pedir;

  useEffect(() => {
    const controlador = new AbortController();
    setResultado({ clave, datos: null, estado: "cargando" });

    pedirActual.current(controlador.signal).then(
      (datos) => {
        if (!controlador.signal.aborted) setResultado({ clave, datos, estado: "lista" });
      },
      (error) => {
        if (controlador.signal.aborted) return;
        console.error(error);
        setResultado({ clave, datos: null, estado: error instanceof ErrorApi && error.codigo === 404 ? "inexistente" : "error" });
      }
    );

    return () => controlador.abort();
  }, [clave, intento]);

  // Al cambiar la clave no se muestran, ni por un instante, los datos de la anterior.
  const vigente = resultado.clave === clave ? resultado : { datos: null, estado: "cargando" as const };
  return { datos: vigente.datos, estado: vigente.estado, reintentar: () => setIntento((actual) => actual + 1) };
}
