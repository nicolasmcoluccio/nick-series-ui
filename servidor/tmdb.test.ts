import { expect, test, vi } from "vitest";
import { responder } from "./api";
import { aElenco, aPlataformas, aSerie, crearCliente, elegirTrailer, emparejarEpisodios } from "./tmdb";

type Tmdb = Parameters<typeof aSerie>[0];
const tmdb = (datos: Partial<Tmdb> = {}): Tmdb => ({
  id: 1, name: "Los Simpson", original_name: "The Simpsons", original_language: "en", overview: "Una familia.", genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }],
  status: "Returning Series", first_air_date: "1989-12-17", last_air_date: "2026-12-27", vote_average: 8.04, vote_count: 10, networks: [{ name: "FOX" }], poster_path: "/a.jpg",
  seasons: [], translations: { translations: [] }, ...datos,
});
const traducciones = (...lista: [string, string, string][]) => ({ translations: lista.map(([iso_639_1, name, overview]) => ({ iso_639_1, data: { name, overview } })) });

test("pasa los datos de TMDB a los de la app, en español", () => {
  expect(aSerie(tmdb())).toMatchObject({ name: "Los Simpson", genres: ["Ciencia ficción y fantasía"], status: "emision", ended: null, rating: { average: 8 }, canal: "FOX", idiomaResumen: "es" });
  expect(aSerie(tmdb({ status: "Canceled", vote_count: 0 }))).toMatchObject({ status: "finalizada", ended: "2026-12-27", rating: { average: null } });
});

test("si falta el resumen usa otro español y recién después el inglés", () => {
  const translations = traducciones(["en", "", "A family."], ["es", "", "Familia de España."]);
  expect(aSerie(tmdb({ overview: "", translations }))).toMatchObject({ summary: "Familia de España.", idiomaResumen: "es" });
  expect(aSerie(tmdb({ overview: "", translations: traducciones(["en", "", "A family."]) }))).toMatchObject({ summary: "A family.", idiomaResumen: "en" });
});

test("no muestra nombres en otro alfabeto si hay uno legible", () => {
  const japonesa = { name: "鬼滅の刃", original_name: "鬼滅の刃", original_language: "ja" };
  expect(aSerie(tmdb({ ...japonesa, translations: traducciones(["en", "Demon Slayer", ""]) })).name).toBe("Demon Slayer");
});

test("acorta los personajes de quienes hacen muchas voces", () => {
  const cast = [{ id: 1, name: "Dan", profile_path: null, roles: [{ character: "Homero 'Homie' Simpson / Abe / Barney (voice)" }] }];
  expect(aElenco({ cast })[0].personaje).toBe("Homero Simpson / Abe");
});

test("completa los nombres de episodios sin traducir y no cuenta los especiales", async () => {
  const pedidos: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (direccion: string) => {
    pedidos.push(direccion);
    const { pathname, searchParams } = new URL(direccion);
    if (pathname.endsWith("/aggregate_credits")) return Response.json({ cast: [] });
    const nombre = { "es-MX": "Episodio 1", "es-ES": "Piloto" }[searchParams.get("language")!];
    const episodes = [{ id: 11, name: nombre, season_number: 1, episode_number: 1, air_date: "2001-01-01", runtime: 40 }];
    return Response.json({ videos: { results: [] }, "watch/providers": { results: {} }, ...tmdb({ seasons: [{ season_number: 0 }, { season_number: 1 }] }), "season/1": { episodes } });
  }));
  expect((await crearCliente("x").traerDetalle(1)).episodios).toMatchObject([{ id: 11, name: "Piloto", emision: "2001-01-01" }]);
  expect(pedidos.join()).not.toMatch(/season%2F0|language=en-US&append/);
});

test("elige el tráiler en español y evita los de temporadas avanzadas", () => {
  const video = (key: string, datos = {}) => ({ key, name: "Tráiler", site: "YouTube", type: "Trailer", official: true, iso_639_1: "en", published_at: "2020-01-01", ...datos });
  const elegir = (...videos: ReturnType<typeof video>[]) => elegirTrailer(videos)?.clave;
  expect(elegir(video("en"), video("es", { iso_639_1: "es" }))).toBe("es");
  expect(elegir(video("t5", { name: "TRAILER Temporada 5", iso_639_1: "es", official: false }), video("en"))).toBe("en");
  expect(elegir(video("adelanto", { type: "Teaser", iso_639_1: "es" }), video("en"))).toBe("en");
  expect(elegir(video("vimeo", { site: "Vimeo" }), video("detras", { type: "Featurette" }))).toBeUndefined();
});

test("junta los planes y canales repetidos de cada plataforma", () => {
  const lista = (...nombres: string[]) => nombres.map((provider_name, display_priority) => ({ provider_name, display_priority, logo_path: "/l.png" }));
  const { AR, ES } = aPlataformas({
    AR: { flatrate: lista("Netflix Standard with Ads", "Netflix", "HBO Max Amazon Channel", "HBO Max"), rent: lista("Claro video"), buy: lista("Claro video") },
    ES: { flatrate: lista("AMC+ Amazon Channel", "AMC Plus Apple TV channel", "Disney Plus"), free: lista("3Cat"), ads: lista("3Cat") },
  });
  const nombres = (plataformas: { nombre: string }[]) => plataformas.map(({ nombre }) => nombre);
  expect(nombres(AR.suscripcion)).toEqual(["Netflix", "HBO Max"]);
  expect(nombres(AR.compra)).toEqual(["Claro video"]);
  expect(nombres(ES.suscripcion)).toEqual(["Disney+", "AMC+ (canal de Prime Video)"]);
  expect(nombres(ES.gratis)).toEqual(["3Cat"]);
});

test("informa el país de la conexión sin guardar copias", async () => {
  const respuesta = await responder({ method: "GET", url: "http://localhost/api/pais" }, "x", "ES");
  expect(await respuesta.json()).toEqual({ pais: "ES" });
  expect(respuesta.headers.get("Cache-Control")).toBe("no-store");
});

test("empareja los episodios de la API anterior aunque un doble corra la numeración", () => {
  const nuevo = (id: number, number: number, emision: string | null) => ({ id, name: "", season: 1, number, emision, runtime: null });
  const viejo = (id: number, number: number | null, airdate: string) => ({ id, season: 1, number, airdate });
  const nuevos = [nuevo(91, 1, "2001-01-01"), nuevo(92, 2, "2001-01-08"), nuevo(93, 3, null)];
  const viejos = [viejo(1, 1, "2001-01-01"), viejo(2, 2, "2001-01-01"), viejo(3, 3, "2001-01-08"), viejo(4, 3, "2001-01-15"), viejo(5, null, "")];
  expect(emparejarEpisodios(viejos, nuevos)).toEqual({ 1: 91, 2: 91, 3: 92, 4: 93 });
});

test("la API rechaza lo que no conoce y no muestra detalles internos", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const pedir = async (ruta: string, token?: string, method = "GET") => (await responder({ method, url: `http://localhost/api/${ruta}` }, token)).status;
  expect(await pedir("otra", "x")).toBe(404);
  expect(await pedir("series/1/../../account", "x")).toBe(404);
  expect(await pedir("buscar?q=", "x")).toBe(400);
  expect(await pedir("destacadas", "x", "POST")).toBe(405);
  expect(await pedir("destacadas")).toBe(500);
});
