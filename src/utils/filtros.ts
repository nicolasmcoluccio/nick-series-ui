import type { EstadoSerie, Serie } from "../types";

export type Orden = "" | "nombre" | "rating";

export interface Filtros {
  genero: string;
  estado: string;
  anioEstreno: string;
  anioFin: string;
  orden: Orden;
}

export const FILTROS_VACIOS: Filtros = { genero: "", estado: "", anioEstreno: "", anioFin: "", orden: "" };

export const ESTADOS: { valor: EstadoSerie; etiqueta: string }[] = [
  { valor: "desarrollo", etiqueta: "En desarrollo" },
  { valor: "emision", etiqueta: "En emisión" },
  { valor: "finalizada", etiqueta: "Finalizada" },
];

export const etiquetaEstado = (estado: EstadoSerie) => ESTADOS.find(({ valor }) => valor === estado)?.etiqueta;

/** Devuelve las series que cumplen todos los filtros, en el orden elegido y sin modificar la lista original. */
export function aplicarFiltros(series: Serie[], { genero, estado, anioEstreno, anioFin, orden }: Filtros): Serie[] {
  const filtradas = series.filter(
    (serie) =>
      (!genero || serie.genres.includes(genero)) &&
      (!estado || serie.status === estado) &&
      (!anioEstreno || serie.premiered?.startsWith(anioEstreno)) &&
      (!anioFin || serie.ended?.startsWith(anioFin))
  );

  if (orden === "nombre") filtradas.sort((a, b) => a.name.localeCompare(b.name));
  if (orden === "rating") filtradas.sort((a, b) => (b.rating.average ?? -1) - (a.rating.average ?? -1));
  return filtradas;
}
