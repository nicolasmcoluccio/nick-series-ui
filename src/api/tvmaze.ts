import type { ResultadoBusqueda, Serie, SerieApi } from "../types";

const URL_BASE = "https://api.tvmaze.com";

async function pedir<T>(ruta: string, signal?: AbortSignal): Promise<T> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, { signal });
  if (!respuesta.ok) {
    throw new Error(`TVMaze respondió ${respuesta.status}`);
  }
  return respuesta.json();
}

// Solo se conservan los campos que usa la app, porque las favoritas se guardan en localStorage.
const aSerie = (show: SerieApi): Serie => ({
  id: show.id,
  name: show.name,
  genres: show.genres,
  status: show.status,
  premiered: show.premiered,
  ended: show.ended,
  rating: show.rating,
  network: show.network && { id: show.network.id, name: show.network.name },
  webChannel: show.webChannel && { id: show.webChannel.id, name: show.webChannel.name },
  image: show.image,
  summary: show.summary,
});

export async function buscarSeries(busqueda: string, signal?: AbortSignal): Promise<Serie[]> {
  const resultado = await pedir<ResultadoBusqueda[]>(`/search/shows?q=${encodeURIComponent(busqueda)}`, signal);
  return resultado.map(({ show }) => aSerie(show));
}

/**
 * TVMaze no tiene un ranking de populares. La primera página de su catálogo reúne
 * unas 240 series muy conocidas, que se ordenan por popularidad y después por rating.
 */
export async function traerSeriesDestacadas(signal?: AbortSignal): Promise<Serie[]> {
  const catalogo = await pedir<SerieApi[]>("/shows?page=0", signal);
  return catalogo.sort((a, b) => b.weight - a.weight || (b.rating.average ?? 0) - (a.rating.average ?? 0)).map(aSerie);
}
