import type { DetalleSerie, Episodio, Integrante, ResultadoBusqueda, Serie, SerieApi } from "../types";

const URL_BASE = "https://api.tvmaze.com";

export class ErrorApi extends Error {
  constructor(readonly codigo: number) {
    super(`TVMaze respondió ${codigo}`);
  }
}

const ESPERA_POR_LIMITE_MS = 3000;

async function pedir<T>(ruta: string, signal?: AbortSignal, reintentos = 3): Promise<T> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, { signal });
  // TVMaze limita la cantidad de pedidos cada 10 segundos.
  if (respuesta.status === 429 && reintentos > 0) {
    await new Promise((resolver) => setTimeout(resolver, ESPERA_POR_LIMITE_MS));
    signal?.throwIfAborted();
    return pedir(ruta, signal, reintentos - 1);
  }
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status);
  }
  return respuesta.json();
}

// Solo se conservan los campos que usa la app, porque las series seguidas se guardan en el navegador.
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

const aEpisodio = ({ id, name, season, number, airstamp, runtime }: Episodio): Episodio => ({ id, name, season, number, airstamp: airstamp || null, runtime });

export async function traerDetalleSerie(id: number, signal?: AbortSignal): Promise<DetalleSerie> {
  const show = await pedir<SerieApi & { _embedded: { episodes: Episodio[]; cast: Integrante[] } }>(`/shows/${id}?embed[]=episodes&embed[]=cast`, signal);
  return { serie: aSerie(show), episodios: show._embedded.episodes.map(aEpisodio), elenco: show._embedded.cast };
}

const episodiosPorSerie = new Map<number, Promise<Episodio[]>>();

/** Guarda la respuesta mientras la página está abierta, porque se usa en varios lugares. */
export function traerEpisodios(id: number): Promise<Episodio[]> {
  let episodios = episodiosPorSerie.get(id);
  if (!episodios) {
    episodios = pedir<Episodio[]>(`/shows/${id}/episodes`).then((lista) => lista.map(aEpisodio));
    episodios.catch(() => episodiosPorSerie.delete(id));
    episodiosPorSerie.set(id, episodios);
  }
  return episodios;
}
