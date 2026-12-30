import type { ResultadoBusqueda, Serie } from "../types";

const URL_BASE = "https://api.tvmaze.com";

export async function buscarSeries(busqueda: string, signal?: AbortSignal): Promise<Serie[]> {
  const respuesta = await fetch(`${URL_BASE}/search/shows?q=${encodeURIComponent(busqueda)}`, { signal });
  if (!respuesta.ok) {
    throw new Error(`TVMaze respondió ${respuesta.status}`);
  }

  const resultado: ResultadoBusqueda[] = await respuesta.json();
  // Solo se conservan los campos que usa la app, porque las favoritas se guardan en localStorage.
  return resultado.map(({ show }) => ({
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
  }));
}
