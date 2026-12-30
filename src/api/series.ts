import type { DetalleSerie, Episodio, Serie, SerieConvertida } from "../types";

export class ErrorApi extends Error {
  constructor(readonly codigo: number) {
    super(`La API respondió ${codigo}`);
  }
}

async function pedir<T>(ruta: string, signal?: AbortSignal): Promise<T> {
  const respuesta = await fetch(`/api${ruta}`, { signal });
  if (!respuesta.ok) throw new ErrorApi(respuesta.status);
  return respuesta.json();
}

export const buscarSeries = (busqueda: string, signal?: AbortSignal) => pedir<Serie[]>(`/buscar?q=${encodeURIComponent(busqueda)}`, signal);

export const traerSeriesDestacadas = (signal?: AbortSignal) => pedir<Serie[]>("/destacadas", signal);

export const traerDetalleSerie = (id: number, signal?: AbortSignal) => pedir<DetalleSerie>(`/series/${id}`, signal);

export const convertirSerie = (idTvmaze: number) => pedir<SerieConvertida>(`/tvmaze/${idTvmaze}`);

const PAIS_POR_DEFECTO = "AR";

/** País de la conexión. Si no se puede saber, usa el del idioma del navegador. */
export async function detectarPais(signal?: AbortSignal): Promise<string> {
  const pais = await pedir<{ pais: string | null }>("/pais", signal).then((datos) => datos.pais, () => null);
  if (pais) return pais;
  // La región puede no ser un país: "es-419" es el español de Latinoamérica.
  const { region } = new Intl.Locale(navigator.language);
  return region && /^[A-Z]{2}$/.test(region) ? region : PAIS_POR_DEFECTO;
}

const episodiosPorSerie = new Map<number, Promise<Episodio[]>>();

/** Guarda la respuesta mientras la página está abierta, porque se usa en varios lugares. */
export function traerEpisodios(id: number): Promise<Episodio[]> {
  let episodios = episodiosPorSerie.get(id);
  if (!episodios) {
    episodios = traerDetalleSerie(id).then((detalle) => detalle.episodios);
    episodios.catch(() => episodiosPorSerie.delete(id));
    episodiosPorSerie.set(id, episodios);
  }
  return episodios;
}
