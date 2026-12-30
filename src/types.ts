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
