export interface Canal {
  id: number;
  name: string;
}

export interface Serie {
  id: number;
  name: string;
  genres: string[];
  status: string | null;
  premiered: string | null;
  ended: string | null;
  rating: { average: number | null };
  network: Canal | null;
  webChannel: Canal | null;
  image: { medium: string; original: string } | null;
  summary: string | null;
}

/** Serie tal como la devuelve TVMaze. `weight` es su popularidad, de 0 a 100. */
export interface SerieApi extends Serie {
  weight: number;
}

/** Elemento que devuelve https://api.tvmaze.com/search/shows */
export interface ResultadoBusqueda {
  score: number;
  show: SerieApi;
}

export interface Episodio {
  id: number;
  name: string;
  season: number;
  number: number | null;
  /** Fecha y hora de emisión en ISO 8601. Falta si todavía no se anunció. */
  airstamp: string | null;
  runtime: number | null;
}

export interface Integrante {
  person: { id: number; name: string; image: { medium: string } | null };
  character: { id: number; name: string };
}

export interface DetalleSerie {
  serie: Serie;
  episodios: Episodio[];
  elenco: Integrante[];
}
