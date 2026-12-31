export type EstadoSerie = "desarrollo" | "emision" | "finalizada";

export interface Serie {
  id: number;
  name: string;
  genres: string[];
  status: EstadoSerie | null;
  premiered: string | null;
  ended: string | null;
  rating: { average: number | null };
  canal: string | null;
  image: { medium: string; original: string } | null;
  summary: string | null;
  /** Si no hay resumen en español, se usa el inglés. */
  idiomaResumen: "es" | "en";
}

export interface Episodio {
  id: number;
  name: string;
  season: number;
  number: number;
  /** Día de emisión (AAAA-MM-DD). Falta si todavía no se anunció. */
  emision: string | null;
  runtime: number | null;
}

export interface Integrante {
  id: number;
  nombre: string;
  personaje: string;
  foto: string | null;
}

/** Video de YouTube. */
export interface Trailer {
  clave: string;
  nombre: string;
  idioma: string;
}

export interface Plataforma {
  nombre: string;
  logo: string;
}

/** Dónde ver una serie, por código de país (AR, ES...). */
export type PlataformasPorPais = Record<string, { suscripcion: Plataforma[]; gratis: Plataforma[]; compra: Plataforma[] }>;

export interface DetalleSerie {
  serie: Serie;
  trailer: Trailer | null;
  plataformas: PlataformasPorPais;
  episodios: Episodio[];
  elenco: Integrante[];
}

/** Serie guardada con la API anterior (TVMaze), pasada a TMDB. */
export interface SerieConvertida {
  serie: Serie;
  /** Id de TMDB de cada episodio, por su id anterior. */
  episodios: Record<number, number>;
}
