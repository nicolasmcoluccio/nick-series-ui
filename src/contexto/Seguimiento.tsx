import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { guardarSeguidas, leerSeguidas, type EstadoSeguimiento, type SerieSeguida } from "../almacen/seguimiento";
import type { Serie } from "../types";

interface Seguimiento {
  seguidas: SerieSeguida[];
  buscarSeguida: (id: number) => SerieSeguida | undefined;
  /** Agrega la serie si todavía no estaba. */
  cambiarEstado: (serie: Serie, estado: EstadoSeguimiento) => void;
  quitar: (serie: Serie) => void;
}

const Contexto = createContext<Seguimiento | null>(null);

export function SeguimientoProvider({ children }: { children: ReactNode }) {
  const [seguidas, setSeguidas] = useState(leerSeguidas);

  useEffect(() => guardarSeguidas(seguidas), [seguidas]);

  const valor = useMemo<Seguimiento>(
    () => ({
      seguidas,
      buscarSeguida: (id) => seguidas.find(({ serie }) => serie.id === id),
      cambiarEstado: (serie, estado) =>
        setSeguidas((actuales) =>
          actuales.some((seguida) => seguida.serie.id === serie.id)
            ? actuales.map((seguida) => (seguida.serie.id === serie.id ? { ...seguida, serie, estado } : seguida))
            : [...actuales, { serie, estado }]
        ),
      quitar: ({ id }) => setSeguidas((actuales) => actuales.filter(({ serie }) => serie.id !== id)),
    }),
    [seguidas]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSeguimiento() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useSeguimiento necesita un SeguimientoProvider");
  return valor;
}
