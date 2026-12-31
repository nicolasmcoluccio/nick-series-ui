import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { SesionProvider } from "./contexto/Sesion";
import App from "./App";

const show = (id: number, name: string, datos = {}) => ({ id, name, genres: [], status: "finalizada", premiered: null, ended: null, rating: { average: null }, canal: null, image: null, summary: null, idiomaResumen: "es", ...datos });

const DETALLE = {
  serie: show(2, "Popular"),
  trailer: { clave: "abc123", nombre: "Tráiler oficial", idioma: "en" },
  plataformas: {
    AR: { suscripcion: [{ nombre: "Netflix", logo: "n.png" }], gratis: [], compra: [] },
    ES: { suscripcion: [{ nombre: "Movistar Plus+", logo: "m.png" }], gratis: [], compra: [] },
  },
  episodios: [
    { id: 21, name: "Piloto", season: 1, number: 1, emision: "2001-01-01", runtime: 40 },
    { id: 22, name: "Regreso", season: 2, number: 1, emision: null, runtime: null },
  ],
  elenco: [{ id: 5, nombre: "Ana Actriz", personaje: "Personaje", foto: null }],
};

const RESPUESTAS: [RegExp, unknown][] = [
  [/^\/api\/destacadas$/, [show(3, "Popular y mejor"), show(2, "Popular"), show(1, "Poco vista")]],
  [/^\/api\/pais$/, { pais: "AR" }],
  [/^\/api\/buscar/, [show(9, "Lost")]],
  [/^\/api\/series\/77$/, { ...DETALLE, episodios: [{ id: 771, name: "Estreno", season: 3, number: 1, emision: "2999-01-01", runtime: 40 }] }],
  [/^\/api\/series\/2$/, DETALLE],
  [/^\/api\/tvmaze\/500$/, { serie: DETALLE.serie, episodios: { 9001: 21 } }],
];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("sesion", "personal");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const datos = RESPUESTAS.find(([ruta]) => ruta.test(url))?.[1];
      return { ok: datos !== undefined, status: datos ? 200 : 404, json: async () => datos };
    })
  );
});

const abrir = (direccion = "/") =>
  render(
    <MemoryRouter initialEntries={[direccion]}>
      <SesionProvider>
        <App />
      </SesionProvider>
    </MemoryRouter>
  );
const nombres = () => screen.getAllByRole("listitem").map((tarjeta) => tarjeta.querySelector(".tarjeta__nombre")?.textContent);

test("arranca con las destacadas y las reemplaza al buscar", async () => {
  abrir();
  expect(screen.getByRole("heading", { name: /qué vemos hoy/i })).toBeInTheDocument();
  await screen.findByRole("button", { name: "Popular" });
  expect(nombres()).toEqual(["Popular y mejor", "Popular", "Poco vista"]);

  const buscador = screen.getByRole("searchbox", { name: "Buscar series" });
  await userEvent.type(buscador, "lost");
  await screen.findByRole("button", { name: "Lost" });
  expect(nombres()).toEqual(["Lost"]);
  expect(screen.queryByRole("heading", { name: /qué vemos hoy/i })).not.toBeInTheDocument();

  await userEvent.clear(buscador);
  expect(nombres()).toHaveLength(3);
});

test("sorprendeme abre la ficha de una serie", async () => {
  abrir();
  const boton = screen.getByRole("button", { name: "Sorprendeme" });
  expect(boton).toBeDisabled();
  await screen.findByRole("button", { name: "Popular" });
  await userEvent.click(boton);
  expect(screen.getByRole("dialog", { name: /popular|poco vista/i })).toBeInTheDocument();
});

test("sigue una serie: la agrega, cambia su estado y la quita", async () => {
  abrir();
  await userEvent.click(await screen.findByRole("button", { name: "Agregar Popular a Mis series" }));
  await userEvent.click(screen.getByRole("button", { name: "Popular está en Mis series (Pendiente). Cambiar" }));
  await userEvent.click(screen.getByRole("button", { name: "Viendo" }));
  expect(JSON.parse(localStorage.getItem("series")!)).toMatchObject([{ serie: { id: 2 }, estado: "viendo" }]);
  await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));

  await userEvent.click(screen.getByRole("link", { name: "Mis series 1" }));
  expect(screen.getByRole("button", { name: "Viendo 1" })).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(screen.getByRole("button", { name: "Pendientes 0" }));
  expect(screen.queryByRole("link", { name: "Popular" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Viendo 1" }));
  await userEvent.click(screen.getByRole("link", { name: "Popular" }));
  await userEvent.click(await screen.findByRole("button", { name: "Quitar" }));
  expect(screen.getByRole("link", { name: "Mis series 0" })).toBeInTheDocument();
});

test("abre una búsqueda desde la dirección", async () => {
  abrir("/?q=lost");
  await screen.findByRole("button", { name: "Lost" });
  expect(screen.getByRole("searchbox", { name: "Buscar series" })).toHaveValue("lost");
});

test("de la ficha se llega a la página de la serie, con episodios y elenco", async () => {
  abrir();
  await userEvent.click(await screen.findByRole("button", { name: "Popular" }));
  await userEvent.click(screen.getByRole("link", { name: "Ver episodios y elenco" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Popular" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("Piloto")).toBeInTheDocument();
  expect(screen.getByText("Ana Actriz")).toBeInTheDocument();

  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Temporada" }), "2");
  expect(screen.getByText("Regreso")).toBeInTheDocument();
  expect(screen.queryByText("Piloto")).not.toBeInTheDocument();
});

test.each(["/serie/abc", "/cualquier-cosa"])("muestra el aviso de página inexistente en %s", async (direccion) => {
  abrir(direccion);
  expect(await screen.findByText("La página que buscás no existe o cambió de lugar.")).toBeInTheDocument();
});

test("marca episodios, ajusta el estado y muestra el progreso", async () => {
  abrir("/serie/2");
  await userEvent.click(await screen.findByRole("checkbox", { name: /piloto/i }));
  // Terminó y se vieron todos los emitidos: pasa sola a vista.
  expect(screen.getByRole("button", { name: "Vista" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("1 de 1 vistos")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("series")!)).toMatchObject([{ estado: "vista", vistos: [21] }]);

  await userEvent.click(screen.getByRole("button", { name: "Desmarcar temporada" }));
  expect(screen.getByRole("button", { name: "Viendo" })).toHaveAttribute("aria-pressed", "true");

  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Temporada" }), "2");
  expect(screen.getByRole("checkbox", { name: /regreso/i })).toBeDisabled();

  await userEvent.click(screen.getByRole("link", { name: "Mis series 1" }));
  expect(await screen.findByText("0 de 1 vistos")).toBeInTheDocument();
  expect(screen.getByText(/Piloto/)).toBeInTheDocument();
});

test("avisa antes de quitar una serie con progreso", async () => {
  abrir("/serie/2");
  await userEvent.click(await screen.findByRole("checkbox", { name: /piloto/i }));
  await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
  expect(screen.getByText("Se va a borrar tu progreso en Popular: 1 episodio visto.")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(screen.getByRole("link", { name: "Mis series 1" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
  await userEvent.click(screen.getByRole("button", { name: "Quitar serie" }));
  expect(screen.getByRole("link", { name: "Mis series 0" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("muestra el próximo episodio de las series en emisión que se están viendo", async () => {
  const seguida = (id: number, name: string, status: string, estado: string) => ({ serie: { ...show(id, name), status }, estado, vistos: [] });
  localStorage.setItem("series", JSON.stringify([seguida(77, "En emisión", "emision", "viendo"), seguida(2, "Popular", "finalizada", "viendo")]));
  abrir("/mis-series");
  const proximos = await screen.findByRole("heading", { name: "Próximos episodios" });
  const links = within(proximos.parentElement!).getAllByRole("link");
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveTextContent(/En emisión.*T3 E1/);
});

test("sin sesión pide entrar, conserva las series propias y vuelve a la dirección pedida", async () => {
  localStorage.removeItem("sesion");
  localStorage.setItem("series", JSON.stringify([{ serie: show(2, "Popular"), estado: "pendiente", vistos: [] }]));
  abrir("/mis-series");
  await userEvent.type(screen.getByRole("textbox", { name: "Tu nombre" }), "Nico{Enter}");
  expect(screen.getByText("Hola, Nico")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Mis series 1" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Salir" }));
  expect(screen.getByRole("textbox", { name: "Tu nombre" })).toHaveValue("Nico");
  expect(JSON.parse(localStorage.getItem("series")!)).toHaveLength(1);
});

test("la demo carga series de ejemplo sin tocar las propias y se borra al salir", async () => {
  localStorage.removeItem("sesion");
  localStorage.setItem("series", "[]");
  const api = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (url, opciones) => {
    const id = Number(/series\/(\d+)$/.exec(String(url))?.[1]);
    return id ? ({ ok: true, json: async () => ({ ...DETALLE, serie: show(id, `Serie ${id}`) }) } as Response) : api(url, opciones);
  });
  abrir("/mis-series");
  await userEvent.click(screen.getByRole("button", { name: "Probar demo" }));
  expect(await screen.findByRole("link", { name: "Mis series 6" })).toBeInTheDocument();
  expect(localStorage.getItem("series")).toBe("[]");

  await userEvent.click(screen.getByRole("button", { name: "Salir de la demo" }));
  expect(localStorage.getItem("series-demo")).toBeNull();
});

test("si la demo no carga, avisa y deja reintentar", async () => {
  localStorage.removeItem("sesion");
  vi.mocked(fetch).mockRejectedValue(new Error("sin conexión"));
  abrir();
  await userEvent.click(screen.getByRole("button", { name: "Probar demo" }));
  expect(await screen.findByText(/no pudimos preparar la demo/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Probar demo" })).toBeEnabled();
});

const anterior = (id: number, name: string) => ({ serie: { id, name }, estado: "viendo", vistos: [9001, 9002] });

test("convierte las series de la API anterior sin perder el progreso ni borrar el original", async () => {
  localStorage.setItem("seguimiento", JSON.stringify([anterior(500, "Popular")]));
  abrir("/mis-series");
  expect(await screen.findByRole("link", { name: "Mis series 1" })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("series")!)).toMatchObject([{ serie: { id: 2 }, estado: "viendo", vistos: [21] }]);
  expect(localStorage.getItem("seguimiento")).not.toBeNull();
});

test("avisa qué series no se pudieron convertir", async () => {
  localStorage.setItem("seguimiento", JSON.stringify([anterior(500, "Popular"), anterior(404, "Rareza")]));
  abrir("/mis-series");
  expect(await screen.findByText(/no están en el catálogo nuevo: Rareza/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Seguir" }));
  expect(screen.getByRole("link", { name: "Mis series 1" })).toBeInTheDocument();
});

test("el tráiler se carga recién al abrirlo", async () => {
  abrir("/serie/2");
  const boton = await screen.findByRole("link", { name: "Ver tráiler" });
  expect(screen.queryByTitle("Tráiler oficial")).not.toBeInTheDocument();
  await userEvent.click(boton);
  expect(screen.getByTitle("Tráiler oficial")).toHaveAttribute("src", expect.stringContaining("youtube-nocookie.com/embed/abc123"));
  await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(screen.queryByTitle("Tráiler oficial")).not.toBeInTheDocument();
});

test("muestra las plataformas del país de la conexión y recuerda el que se elija", async () => {
  const { unmount } = abrir("/serie/2");
  expect(await screen.findByText("Netflix")).toBeInTheDocument();
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "País" }), "España");
  expect(screen.getByText("Movistar Plus+")).toBeInTheDocument();
  expect(screen.queryByText("Netflix")).not.toBeInTheDocument();
  unmount();
  abrir("/serie/2");
  expect(await screen.findByText("Movistar Plus+")).toBeInTheDocument();
});

test("avisa si la serie no está en el país de quien mira", async () => {
  localStorage.setItem("pais", "UY");
  abrir("/serie/2");
  expect(await screen.findByText(/no está en ninguna plataforma en Uruguay/)).toBeInTheDocument();
});

test.each([
  ["es-ES", "España"],
  ["es-419", "Argentina"],
])("si no se sabe el país de la conexión, usa el del idioma %s", async (idioma, pais) => {
  vi.spyOn(navigator, "language", "get").mockReturnValue(idioma);
  const api = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (url, opciones) => (url === "/api/pais" ? Response.json({ pais: null }) : api(url, opciones)));
  abrir("/serie/2");
  expect(await screen.findByRole("combobox", { name: "País" })).toHaveDisplayValue(pais);
});

test("marca toda la serie después de confirmar, sin contar lo que no se estrenó", async () => {
  const api = vi.mocked(fetch).getMockImplementation()!;
  const episodio = (id: number, season: number, emision: string) => ({ id, name: `Episodio ${id}`, season, number: 1, emision, runtime: 40 });
  const episodios = [episodio(1, 1, "2001-01-01"), episodio(2, 2, "2002-01-01"), episodio(3, 3, "2999-01-01")];
  vi.mocked(fetch).mockImplementation(async (url, opciones) => (url === "/api/series/2" ? Response.json({ ...DETALLE, episodios }) : api(url, opciones)));
  const vistos = () => JSON.parse(localStorage.getItem("series")!)[0]?.vistos;
  abrir("/serie/2");

  await userEvent.click(await screen.findByRole("button", { name: "Marcar toda la serie como vista" }));
  expect(screen.getByText(/te faltan 2 episodios.*no se estrenaron/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(vistos()).toBeUndefined();

  await userEvent.click(screen.getByRole("button", { name: "Marcar toda la serie como vista" }));
  await userEvent.click(screen.getByRole("button", { name: "Marcar todo" }));
  expect(vistos()).toEqual([1, 2]);

  await userEvent.click(screen.getByRole("button", { name: "Desmarcar toda la serie" }));
  await userEvent.click(screen.getByRole("button", { name: "Desmarcar todo" }));
  expect(vistos()).toEqual([]);
});

test("el póster se abre completo sin cerrar la ficha", async () => {
  const api = vi.mocked(fetch).getMockImplementation()!;
  const serie = show(2, "Popular", { image: { medium: "chica.jpg", original: "grande.jpg" } });
  vi.mocked(fetch).mockImplementation(async (url, opciones) => (url === "/api/destacadas" ? Response.json([serie]) : api(url, opciones)));
  abrir();
  await userEvent.click(await screen.findByRole("button", { name: "Popular" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver completo el póster de Popular" }));
  const poster = screen.getByRole("dialog", { name: "Póster de Popular" });
  fireEvent(poster, new Event("cancel", { bubbles: true }));
  expect(screen.queryByRole("dialog", { name: "Póster de Popular" })).not.toBeInTheDocument();
  expect(screen.getByRole("dialog", { name: "Popular" })).toBeInTheDocument();
});

test("en celular el tráiler va directo a YouTube", async () => {
  vi.stubGlobal("matchMedia", (consulta: string) => ({ matches: consulta.includes("max-width"), addEventListener() {}, removeEventListener() {} }));
  abrir("/serie/2");
  const link = await screen.findByRole("link", { name: "Ver tráiler" });
  expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=abc123");
  await userEvent.click(link);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("al marcar un episodio se marcan los anteriores, al desmarcarlo los siguientes, y se puede deshacer", async () => {
  const api = vi.mocked(fetch).getMockImplementation()!;
  const episodio = (id: number, season: number, number: number, emision = "2001-01-01") => ({ id, name: `Capítulo ${id}`, season, number, emision, runtime: 40 });
  const episodios = [episodio(10, 1, 1), episodio(21, 2, 1), episodio(22, 2, 2), episodio(23, 2, 3), episodio(24, 2, 4), episodio(25, 2, 5, "2999-01-01")];
  vi.mocked(fetch).mockImplementation(async (url, opciones) => (url === "/api/series/2" ? Response.json({ ...DETALLE, episodios }) : api(url, opciones)));
  const vistos = () => JSON.parse(localStorage.getItem("series")!)[0].vistos.toSorted();
  const tocar = (id: number) => userEvent.click(screen.getByRole("checkbox", { name: new RegExp(`Capítulo ${id}`) }));
  const deshacer = () => userEvent.click(screen.getByRole("button", { name: "Deshacer" }));
  abrir("/serie/2");
  await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Temporada" }), "2");

  // La temporada anterior no se toca.
  await tocar(23);
  expect(vistos()).toEqual([21, 22, 23]);
  expect(screen.getByText("También marcamos los 2 anteriores")).toBeInTheDocument();
  await deshacer();
  expect(vistos()).toEqual([23]);
  expect(screen.queryByRole("button", { name: "Deshacer" })).not.toBeInTheDocument();

  await tocar(24);
  await tocar(22);
  expect(vistos()).toEqual([21]);
  expect(screen.getByText("También desmarcamos los 2 siguientes")).toBeInTheDocument();
  await deshacer();
  expect(vistos()).toEqual([21, 23, 24]);

  // Sin otros para arrastrar no hay aviso.
  await tocar(22);
  expect(screen.queryByRole("button", { name: "Deshacer" })).not.toBeInTheDocument();
});
