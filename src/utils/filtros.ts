import type { Serie } from "../types";

export type Orden = "" | "nombre" | "rating";

export interface Filtros {
  genero: string;
  estado: string;
  anioEstreno: string;
  anioFin: string;
  orden: Orden;
}

export const FILTROS_VACIOS: Filtros = { genero: "", estado: "", anioEstreno: "", anioFin: "", orden: "" };

export const GENEROS = [
  { valor: "Action", etiqueta: "Acción" },
  { valor: "Adventure", etiqueta: "Aventura" },
  { valor: "Anime", etiqueta: "Anime" },
  { valor: "Comedy", etiqueta: "Comedia" },
  { valor: "Drama", etiqueta: "Drama" },
  { valor: "Romance", etiqueta: "Romance" },
  { valor: "Crime", etiqueta: "Crimen" },
  { valor: "Thriller", etiqueta: "Thriller" },
  { valor: "Horror", etiqueta: "Terror" },
  { valor: "Mystery", etiqueta: "Misterio" },
  { valor: "Supernatural", etiqueta: "Sobrenatural" },
  { valor: "Science-Fiction", etiqueta: "Ciencia ficción" },
  { valor: "Children", etiqueta: "Niños" },
  { valor: "Family", etiqueta: "Familia" },
  { valor: "Fantasy", etiqueta: "Fantasía" },
  { valor: "History", etiqueta: "Historia" },
  { valor: "Medical", etiqueta: "Medicina" },
  { valor: "Legal", etiqueta: "Legal" },
  { valor: "Espionage", etiqueta: "Espionaje" },
  { valor: "War", etiqueta: "Guerra" },
  { valor: "Western", etiqueta: "Western" },
  { valor: "Music", etiqueta: "Música" },
  { valor: "Sports", etiqueta: "Deportes" },
];

export const ESTADOS = [
  { valor: "desarrollo", etiqueta: "En desarrollo", estadosApi: ["In Development"] },
  { valor: "emision", etiqueta: "En emisión", estadosApi: ["Running", "To Be Determined"] },
  { valor: "finalizada", etiqueta: "Finalizada", estadosApi: ["Ended"] },
];

/** Traducen los valores de la API. Si no hay traducción, muestran el valor original. */
export const etiquetaGenero = (genero: string) => GENEROS.find(({ valor }) => valor === genero)?.etiqueta ?? genero;
export const etiquetaEstado = (estado: string) => ESTADOS.find(({ estadosApi }) => estadosApi.includes(estado))?.etiqueta ?? estado;

/** Devuelve las series que cumplen todos los filtros, en el orden elegido y sin modificar la lista original. */
export function aplicarFiltros(series: Serie[], { genero, estado, anioEstreno, anioFin, orden }: Filtros): Serie[] {
  const estadosApi = ESTADOS.find(({ valor }) => valor === estado)?.estadosApi;

  const filtradas = series.filter(
    (serie) =>
      (!genero || serie.genres.includes(genero)) &&
      (!estadosApi || (serie.status !== null && estadosApi.includes(serie.status))) &&
      (!anioEstreno || serie.premiered?.startsWith(anioEstreno)) &&
      (!anioFin || serie.ended?.startsWith(anioFin))
  );

  if (orden === "nombre") filtradas.sort((a, b) => a.name.localeCompare(b.name));
  if (orden === "rating") filtradas.sort((a, b) => (b.rating.average ?? -1) - (a.rating.average ?? -1));
  return filtradas;
}
