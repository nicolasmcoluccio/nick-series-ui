import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { guardarSeguidas, leerSeguidas, type EstadoSeguimiento, type SerieSeguida } from "../almacen/seguimiento";
import type { Episodio, Serie } from "../types";
import { estadoSegunProgreso } from "../utils/progreso";

interface Seguimiento {
  seguidas: SerieSeguida[];
  buscarSeguida: (id: number) => SerieSeguida | undefined;
  /** Agrega la serie si todavía no estaba. */
  cambiarEstado: (serie: Serie, estado: EstadoSeguimiento) => void;
  /** Marca o desmarca episodios y ajusta el estado. Agrega la serie si todavía no estaba. */
  marcarEpisodios: (serie: Serie, episodios: Episodio[], ids: number[], visto: boolean) => void;
  quitar: (serie: Serie) => void;
}

const Contexto = createContext<Seguimiento | null>(null);

export function SeguimientoProvider({ clave, children }: { clave?: string; children: ReactNode }) {
  const [seguidas, setSeguidas] = useState(() => leerSeguidas(clave));

  useEffect(() => guardarSeguidas(seguidas, clave), [seguidas, clave]);

  const valor = useMemo<Seguimiento>(
    () => ({
      seguidas,
      buscarSeguida: (id) => seguidas.find(({ serie }) => serie.id === id),
      cambiarEstado: (serie, estado) =>
        setSeguidas((actuales) =>
          actuales.some((seguida) => seguida.serie.id === serie.id)
            ? actuales.map((seguida) => (seguida.serie.id === serie.id ? { ...seguida, serie, estado } : seguida))
            : [...actuales, { serie, estado, vistos: [] }]
        ),
      marcarEpisodios: (serie, episodios, ids, visto) =>
        setSeguidas((actuales) => {
          const previos = actuales.find((seguida) => seguida.serie.id === serie.id)?.vistos ?? [];
          const vistos = visto ? [...new Set([...previos, ...ids])] : previos.filter((id) => !ids.includes(id));
          const nueva = { serie, vistos, estado: estadoSegunProgreso(serie, episodios, vistos) };
          return actuales.some((seguida) => seguida.serie.id === serie.id)
            ? actuales.map((seguida) => (seguida.serie.id === serie.id ? nueva : seguida))
            : [...actuales, nueva];
        }),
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
