import type { Serie } from "../types";

export type EstadoSeguimiento = "pendiente" | "viendo" | "vista";

export interface SerieSeguida {
  serie: Serie;
  estado: EstadoSeguimiento;
  /** Ids de los episodios vistos. */
  vistos: number[];
}

/** Serie guardada cuando la app usaba TVMaze, con los ids de esa API. */
export interface SeguidaAnterior {
  serie: { id: number; name: string };
  estado: EstadoSeguimiento;
  vistos: number[];
}

export const ESTADOS_SEGUIMIENTO: { valor: EstadoSeguimiento; etiqueta: string; plural: string }[] = [
  { valor: "viendo", etiqueta: "Viendo", plural: "Viendo" },
  { valor: "pendiente", etiqueta: "Pendiente", plural: "Pendientes" },
  { valor: "vista", etiqueta: "Vista", plural: "Vistas" },
];

const CLAVE = "series";
const CLAVE_ANTERIOR = "seguimiento";
const CLAVE_FAVORITAS = "seriesFavoritas";

function leerLista<T>(clave: string): T[] | null {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave) ?? "null");
    return Array.isArray(guardado) ? guardado : null;
  } catch {
    return null;
  }
}

/*
 * Único lugar que sabe dónde se guarda el seguimiento. Para sincronizarlo con
 * un servidor alcanza con reemplazar estas funciones.
 */
export const leerSeguidas = (clave = CLAVE): SerieSeguida[] => leerLista<SerieSeguida>(clave) ?? [];

export function guardarSeguidas(seguidas: SerieSeguida[], clave = CLAVE) {
  localStorage.setItem(clave, JSON.stringify(seguidas));
}

export const borrarSeguidas = (clave: string) => localStorage.removeItem(clave);

/** Series de versiones anteriores que falta convertir. No se borran, por si algo sale mal. */
export function leerAnteriores(): SeguidaAnterior[] {
  if (leerLista(CLAVE)) return [];
  const seguidas = leerLista<SeguidaAnterior>(CLAVE_ANTERIOR);
  if (seguidas) return seguidas.map((seguida) => ({ ...seguida, vistos: seguida.vistos ?? [] }));
  // La primera versión tenía una lista única de favoritas: pasan a pendientes.
  return (leerLista<SeguidaAnterior["serie"]>(CLAVE_FAVORITAS) ?? []).map((serie) => ({ serie, estado: "pendiente", vistos: [] }));
}
