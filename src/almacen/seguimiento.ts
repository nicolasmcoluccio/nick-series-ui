import type { Serie } from "../types";

export type EstadoSeguimiento = "pendiente" | "viendo" | "vista";

export interface SerieSeguida {
  serie: Serie;
  estado: EstadoSeguimiento;
  /** Ids de los episodios vistos. */
  vistos: number[];
}

export const ESTADOS_SEGUIMIENTO: { valor: EstadoSeguimiento; etiqueta: string; plural: string }[] = [
  { valor: "viendo", etiqueta: "Viendo", plural: "Viendo" },
  { valor: "pendiente", etiqueta: "Pendiente", plural: "Pendientes" },
  { valor: "vista", etiqueta: "Vista", plural: "Vistas" },
];

const CLAVE = "seguimiento";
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
export function leerSeguidas(clave = CLAVE): SerieSeguida[] {
  const seguidas = leerLista<SerieSeguida>(clave);
  if (seguidas) return seguidas.map((seguida) => ({ ...seguida, vistos: seguida.vistos ?? [] }));

  if (clave !== CLAVE) return [];

  // Antes había una lista única de favoritas: se conservan como pendientes.
  return (leerLista<Serie>(CLAVE_FAVORITAS) ?? []).map((serie) => ({ serie, estado: "pendiente", vistos: [] }));
}

export function guardarSeguidas(seguidas: SerieSeguida[], clave = CLAVE) {
  localStorage.setItem(clave, JSON.stringify(seguidas));
}

export const borrarSeguidas = (clave: string) => localStorage.removeItem(clave);
