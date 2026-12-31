import { GENEROS } from "../src/generos";
import type { DetalleSerie, Episodio, EstadoSerie, Integrante, Plataforma, PlataformasPorPais, Serie, SerieConvertida, Trailer } from "../src/types";

const URL_TMDB = "https://api.themoviedb.org/3";
const URL_IMAGENES = "https://image.tmdb.org/t/p";
const IDIOMA = "es-MX";
/** Donde buscar un nombre de episodio que falte en el idioma principal. */
const IDIOMAS_ALTERNATIVOS = ["es-ES", "en-US"];
const PAGINAS_DESTACADAS = 6;
const EN_PARALELO = 20;
/** Límite de TMDB para sumar datos en un mismo pedido. */
const TEMPORADAS_POR_PEDIDO = 20;
const CANTIDAD_ELENCO = 12;

export class ErrorServidor extends Error {
  constructor(readonly codigo: number, mensaje: string) {
    super(mensaje);
  }
}

interface SerieTmdb {
  id: number;
  name: string;
  original_name: string;
  original_language: string;
  overview: string;
  genres: { id: number; name: string }[];
  status: string;
  first_air_date: string | null;
  last_air_date: string | null;
  vote_average: number;
  vote_count: number;
  networks: { name: string }[];
  poster_path: string | null;
  seasons: { season_number: number }[];
  translations: { translations: { iso_639_1: string; data: { name: string; overview: string } }[] };
}

interface VideoTmdb {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1: string;
  published_at: string;
}

interface PlataformaTmdb {
  provider_name: string;
  logo_path: string;
  display_priority: number;
}

type PlataformasTmdb = Record<string, Partial<Record<"flatrate" | "free" | "ads" | "rent" | "buy", PlataformaTmdb[]>>>;

interface ElencoTmdb {
  cast: { id: number; name: string; profile_path: string | null; roles: { character: string }[] }[];
}

interface EpisodioTmdb {
  id: number;
  name: string;
  season_number: number;
  episode_number: number;
  air_date: string | null;
  runtime: number | null;
}

const ESTADOS: Record<string, EstadoSerie> = {
  Planned: "desarrollo",
  "In Production": "desarrollo",
  Pilot: "desarrollo",
  "Returning Series": "emision",
  Ended: "finalizada",
  Canceled: "finalizada",
};

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

/** Como Promise.all, pero sin superar la cantidad de pedidos simultáneos. */
async function enTandas<T, R>(elementos: T[], hacer: (elemento: T) => Promise<R>): Promise<R[]> {
  const resultados: R[] = [];
  let siguiente = 0;
  const trabajar = async () => {
    while (siguiente < elementos.length) {
      const i = siguiente++;
      resultados[i] = await hacer(elementos[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(EN_PARALELO, elementos.length) }, trabajar));
  return resultados;
}

const imagen = (ruta: string | null, ancho: string) => (ruta ? `${URL_IMAGENES}/${ancho}${ruta}` : null);
const sinTraducir = (nombre: string) => !nombre || /^(episodio|episode|capítulo) \d+$/i.test(nombre);

export function aSerie(tmdb: SerieTmdb): Serie {
  const traduccion = (idioma: string, campo: "name" | "overview") => tmdb.translations.translations.find(({ iso_639_1, data }) => iso_639_1 === idioma && data[campo])?.data[campo];

  // Si falta la traducción, TMDB devuelve el nombre original, que puede no estar en nuestro alfabeto.
  const nombreOriginalIlegible = tmdb.name === tmdb.original_name && !["es", "en"].includes(tmdb.original_language);
  const resumen = tmdb.overview || traduccion("es", "overview");
  const status = ESTADOS[tmdb.status] ?? null;

  return {
    id: tmdb.id,
    name: (nombreOriginalIlegible && (traduccion("es", "name") ?? traduccion("en", "name"))) || tmdb.name,
    genres: tmdb.genres.map(({ id, name }) => GENEROS[id] ?? name),
    status,
    premiered: tmdb.first_air_date || null,
    ended: status === "finalizada" ? tmdb.last_air_date || null : null,
    rating: { average: tmdb.vote_count > 0 ? Math.round(tmdb.vote_average * 10) / 10 : null },
    canal: tmdb.networks[0]?.name ?? null,
    image: tmdb.poster_path ? { medium: imagen(tmdb.poster_path, "w342")!, original: imagen(tmdb.poster_path, "w780")! } : null,
    summary: resumen || traduccion("en", "overview") || null,
    idiomaResumen: resumen ? "es" : "en",
  };
}

const aEpisodio = ({ id, name, season_number, episode_number, air_date, runtime }: EpisodioTmdb): Episodio => ({
  id,
  name: name || `Episodio ${episode_number}`,
  season: season_number,
  number: episode_number,
  emision: air_date || null,
  runtime,
});

export function aElenco({ cast }: ElencoTmdb): Integrante[] {
  return cast.slice(0, CANTIDAD_ELENCO).map(({ id, name, profile_path, roles }) => {
    const [papel = ""] = roles.map(({ character }) => character);
    return {
      id,
      nombre: name,
      // Sin apodos entre comillas. Quien hace muchas voces trae una lista larga: alcanza con las dos primeras.
      personaje: papel.replace(/\s*\(voice\)/i, "").replace(/ '[^']+'(?= )/g, "").split(" / ").slice(0, 2).join(" / "),
      foto: imagen(profile_path, "w185"),
    };
  });
}

/** Prefiere los tráilers en español, los oficiales y los que no cuentan temporadas avanzadas. */
export function elegirTrailer(videos: VideoTmdb[]): Trailer | null {
  const puntaje = ({ type, iso_639_1, official, name }: VideoTmdb) =>
    (type === "Trailer" ? 20 : 0) + (iso_639_1 === "es" ? 4 : 0) + (official ? 3 : 0) + (/(temporada|season|parte|part)\s*([2-9]|1\d)/i.test(name) ? 0 : 3);

  const [elegido] = videos
    .filter(({ site, type }) => site === "YouTube" && (type === "Trailer" || type === "Teaser"))
    .sort((a, b) => puntaje(b) - puntaje(a) || a.published_at.localeCompare(b.published_at));
  return elegido ? { clave: elegido.key, nombre: elegido.name, idioma: elegido.iso_639_1 } : null;
}

const VARIANTE = / (standard )?with ads$| (amazon|apple tv|roku premium) channel$/i;
const NOMBRES_PLATAFORMAS: Record<string, string> = { "Disney Plus": "Disney+", "AMC Plus": "AMC+", "Amazon Video": "Prime Video (tienda)", "Amazon Prime Video": "Prime Video", MovistarTV: "Movistar TV" };

/** TMDB repite cada plataforma por sus planes con anuncios y por los canales de otras. Deja una de cada una. */
function unificarPlataformas(plataformas: PlataformaTmdb[] = []): Plataforma[] {
  const unicas = new Map<string, Plataforma>();
  const ordenadas = plataformas
    .map((plataforma) => ({ ...plataforma, nombre: plataforma.provider_name.trim() }))
    .sort((a, b) => Number(VARIANTE.test(a.nombre)) - Number(VARIANTE.test(b.nombre)) || a.display_priority - b.display_priority);
  for (const { nombre, logo_path } of ordenadas) {
    const base = nombre.replace(VARIANTE, "");
    const visible = NOMBRES_PLATAFORMAS[base] ?? base;
    const clave = visible.toLowerCase().replaceAll(" ", "");
    if (unicas.has(clave)) continue;
    const canal = /(amazon|apple tv|roku)/i.exec(VARIANTE.exec(nombre)?.[0] ?? "")?.[0];
    unicas.set(clave, { nombre: canal ? `${visible} (canal de ${canal === "Amazon" ? "Prime Video" : canal})` : visible, logo: imagen(logo_path, "w92")! });
  }
  return [...unicas.values()];
}

export const aPlataformas = (paises: PlataformasTmdb): PlataformasPorPais =>
  Object.fromEntries(
    Object.entries(paises).map(([pais, { flatrate, free = [], ads = [], rent = [], buy = [] }]) => [
      pais,
      { suscripcion: unificarPlataformas(flatrate), gratis: unificarPlataformas([...free, ...ads]), compra: unificarPlataformas([...rent, ...buy]) },
    ])
  );

export function crearCliente(token: string) {
  async function pedir<T>(ruta: string, parametros: Record<string, string> = {}, reintentos = 2): Promise<T> {
    const consulta = new URLSearchParams({ language: IDIOMA, ...parametros });
    const respuesta = await fetch(`${URL_TMDB}${ruta}?${consulta}`, { headers: { Authorization: `Bearer ${token}` } });
    if (respuesta.status === 429 && reintentos > 0) {
      await esperar(1000);
      return pedir(ruta, parametros, reintentos - 1);
    }
    if (!respuesta.ok) throw new ErrorServidor(respuesta.status === 404 ? 404 : 502, `TMDB respondió ${respuesta.status}`);
    return respuesta.json() as Promise<T>;
  }

  /** Los listados de TMDB no traen estado, final ni canal: se piden por serie. */
  async function completar(ids: number[]): Promise<Serie[]> {
    const series = await enTandas([...new Set(ids)], (id) =>
      pedir<SerieTmdb>(`/tv/${id}`, { append_to_response: "translations" }).then(aSerie, (error) => {
        // Que falle una serie no deja sin resultados a las demás.
        console.error(`Serie ${id}:`, error);
        return null;
      })
    );
    if (ids.length > 0 && series.every((serie) => serie === null)) throw new ErrorServidor(502, "TMDB no devolvió ninguna serie");
    return series.filter((serie) => serie !== null);
  }

  async function pedirTemporadas(id: number, numeros: number[], idioma: string): Promise<EpisodioTmdb[]> {
    const grupos = Array.from({ length: Math.ceil(numeros.length / TEMPORADAS_POR_PEDIDO) }, (_, i) => numeros.slice(i * TEMPORADAS_POR_PEDIDO, (i + 1) * TEMPORADAS_POR_PEDIDO));
    const respuestas = await enTandas(grupos, (grupo) =>
      pedir<Record<string, { episodes: EpisodioTmdb[] } | undefined>>(`/tv/${id}`, { language: idioma, append_to_response: grupo.map((numero) => `season/${numero}`).join() }).then((datos) =>
        grupo.flatMap((numero) => datos[`season/${numero}`]?.episodes ?? [])
      )
    );
    return respuestas.flat();
  }

  async function traerEpisodios({ id, seasons }: SerieTmdb): Promise<Episodio[]> {
    // La temporada 0 reúne los especiales, que no cuentan para el progreso.
    const numeros = seasons.map(({ season_number }) => season_number).filter((numero) => numero > 0);
    let episodios = await pedirTemporadas(id, numeros, IDIOMA);

    for (const idioma of IDIOMAS_ALTERNATIVOS) {
      const incompletas = [...new Set(episodios.filter(({ name }) => sinTraducir(name)).map(({ season_number }) => season_number))];
      if (incompletas.length === 0) break;
      const alternativos = new Map((await pedirTemporadas(id, incompletas, idioma)).map((episodio) => [episodio.id, episodio.name]));
      episodios = episodios.map((episodio) => {
        const alternativo = alternativos.get(episodio.id) ?? "";
        return sinTraducir(episodio.name) && !sinTraducir(alternativo) ? { ...episodio, name: alternativo } : episodio;
      });
    }
    return episodios.map(aEpisodio);
  }

  async function traerDetalle(id: number): Promise<DetalleSerie> {
    // En español, los nombres de personas sin traducir vienen en su alfabeto original. En inglés se pueden leer.
    const [tmdb, elenco] = await Promise.all([
      pedir<SerieTmdb & { videos: { results: VideoTmdb[] }; "watch/providers": { results: PlataformasTmdb } }>(`/tv/${id}`, {
        append_to_response: "translations,videos,watch/providers",
        include_video_language: "es,en",
      }),
      pedir<ElencoTmdb>(`/tv/${id}/aggregate_credits`, { language: "en-US" }),
    ]);
    return {
      serie: aSerie(tmdb),
      trailer: elegirTrailer(tmdb.videos.results),
      plataformas: aPlataformas(tmdb["watch/providers"].results),
      episodios: await traerEpisodios(tmdb),
      elenco: aElenco(elenco),
    };
  }

  return {
    traerDetalle,

    async buscar(texto: string): Promise<Serie[]> {
      const { results } = await pedir<{ results: { id: number }[] }>("/search/tv", { query: texto });
      return completar(results.map(({ id }) => id));
    },

    async destacadas(): Promise<Serie[]> {
      const paginas = await enTandas(
        Array.from({ length: PAGINAS_DESTACADAS }, (_, i) => String(i + 1)),
        (page) => pedir<{ results: { id: number }[] }>("/discover/tv", { sort_by: "vote_count.desc", page })
      );
      return completar(paginas.flatMap(({ results }) => results.map(({ id }) => id)));
    },

    /** Encuentra en TMDB una serie de TVMaze y empareja sus episodios. */
    async convertir(idTvmaze: number): Promise<SerieConvertida> {
      const respuesta = await fetch(`https://api.tvmaze.com/shows/${idTvmaze}?embed[]=episodes`);
      if (!respuesta.ok) throw new ErrorServidor(respuesta.status === 404 ? 404 : 502, `TVMaze respondió ${respuesta.status}`);
      const anterior = (await respuesta.json()) as {
        externals: { imdb: string | null; thetvdb: number | null };
        _embedded: { episodes: EpisodioTvmaze[] };
      };

      const { imdb, thetvdb } = anterior.externals;
      const buscarPor = async (codigo: string | number | null, external_source: string) =>
        codigo ? (await pedir<{ tv_results: { id: number }[] }>(`/find/${codigo}`, { external_source })).tv_results[0]?.id : undefined;
      const id = (await buscarPor(imdb, "imdb_id")) ?? (await buscarPor(thetvdb, "tvdb_id"));
      if (!id) throw new ErrorServidor(404, "La serie no está en TMDB");

      const { serie, episodios } = await traerDetalle(id);
      return { serie, episodios: emparejarEpisodios(anterior._embedded.episodes, episodios) };
    },
  };
}

interface EpisodioTvmaze {
  id: number;
  season: number;
  number: number | null;
  airdate: string;
}

/**
 * Empareja por fecha dentro de la temporada, porque las dos API no siempre numeran igual los
 * episodios dobles. Si la fecha no coincide o se repite, usa el número.
 */
export function emparejarEpisodios(anteriores: EpisodioTvmaze[], nuevos: Episodio[]): Record<number, number> {
  const pares: Record<number, number> = {};
  for (const { id, season, number, airdate } of anteriores) {
    const temporada = nuevos.filter((episodio) => episodio.season === season);
    const mismoDia = temporada.filter(({ emision }) => emision !== null && emision === airdate);
    const nuevo = mismoDia.length === 1 ? mismoDia[0] : temporada.find((episodio) => episodio.number === number);
    if (nuevo) pares[id] = nuevo.id;
  }
  return pares;
}
