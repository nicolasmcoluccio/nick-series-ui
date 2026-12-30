import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { SesionProvider } from "./contexto/Sesion";
import App from "./App";

const show = (id: number, name: string, weight: number, average: number) => ({ id, name, weight, genres: [], status: "Ended", premiered: null, ended: null, rating: { average }, network: null, webChannel: null, image: null, summary: null });

const DETALLE = {
  ...show(2, "Popular", 100, 7),
  _embedded: {
    episodes: [
      { id: 21, name: "Piloto", season: 1, number: 1, airstamp: "2001-01-01T12:00:00Z", runtime: 40 },
      { id: 22, name: "Regreso", season: 2, number: 1, airstamp: null, runtime: null },
    ],
    cast: [{ person: { id: 5, name: "Ana Actriz", image: null }, character: { id: 6, name: "Personaje" } }],
  },
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("sesion", "personal");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () => (url.includes("/shows/77/episodes") ? [{ id: 771, name: "Estreno", season: 3, number: 1, airstamp: "2999-01-01T12:00:00Z", runtime: 40 }] : url.includes("/shows/2?") ? DETALLE : url.includes("/shows/2/episodes") ? DETALLE._embedded.episodes : url.includes("/search/") ? [{ score: 1, show: show(9, "Lost", 90, 8) }] : [show(1, "Poco vista", 10, 9), show(2, "Popular", 100, 7), show(3, "Popular y mejor", 100, 9)]),
    }))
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

test("arranca con las destacadas por popularidad y las reemplaza al buscar", async () => {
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
  expect(JSON.parse(localStorage.getItem("seguimiento")!)).toMatchObject([{ serie: { id: 2 }, estado: "viendo" }]);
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
  expect(JSON.parse(localStorage.getItem("seguimiento")!)).toMatchObject([{ estado: "vista", vistos: [21] }]);

  await userEvent.click(screen.getByRole("button", { name: "Desmarcar temporada" }));
  expect(screen.getByRole("button", { name: "Viendo" })).toHaveAttribute("aria-pressed", "true");

  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Temporada" }), "2");
  expect(screen.getByRole("checkbox", { name: /regreso/i })).toBeDisabled();

  await userEvent.click(screen.getByRole("link", { name: "Mis series 1" }));
  expect(await screen.findByText("0 de 1 vistos")).toBeInTheDocument();
  expect(screen.getByText("Piloto")).toBeInTheDocument();
});

test("avisa antes de quitar una serie con progreso", async () => {
  const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
  abrir("/serie/2");
  await userEvent.click(await screen.findByRole("checkbox", { name: /piloto/i }));
  await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
  expect(confirmar).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: "Mis series 1" })).toBeInTheDocument();
});

test("muestra el próximo episodio de las series en emisión que se están viendo", async () => {
  const seguida = (id: number, name: string, status: string, estado: string) => ({ serie: { ...show(id, name, 1, 1), status }, estado, vistos: [] });
  localStorage.setItem("seguimiento", JSON.stringify([seguida(77, "En emisión", "Running", "viendo"), seguida(2, "Popular", "Ended", "viendo")]));
  abrir("/mis-series");
  const proximos = await screen.findByRole("heading", { name: "Próximos episodios" });
  const links = within(proximos.parentElement!).getAllByRole("link");
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveTextContent(/En emisión.*T3 E1/);
});

test("sin sesión pide entrar, conserva las series propias y vuelve a la dirección pedida", async () => {
  localStorage.removeItem("sesion");
  localStorage.setItem("seguimiento", JSON.stringify([{ serie: show(2, "Popular", 1, 1), estado: "pendiente", vistos: [] }]));
  abrir("/mis-series");
  await userEvent.type(screen.getByRole("textbox", { name: "Tu nombre" }), "Nico{Enter}");
  expect(screen.getByText("Hola, Nico")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Mis series 1" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Salir" }));
  expect(screen.getByRole("textbox", { name: "Tu nombre" })).toHaveValue("Nico");
  expect(JSON.parse(localStorage.getItem("seguimiento")!)).toHaveLength(1);
});

test("la demo carga series de ejemplo sin tocar las propias y se borra al salir", async () => {
  localStorage.removeItem("sesion");
  localStorage.setItem("seguimiento", "[]");
  const api = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (url, opciones) => {
    const id = Number(/shows\/(\d+)\?/.exec(String(url))?.[1]);
    return id ? ({ ok: true, json: async () => ({ ...DETALLE, id, name: `Serie ${id}` }) } as Response) : api(url, opciones);
  });
  abrir("/mis-series");
  await userEvent.click(screen.getByRole("button", { name: "Probar demo" }));
  expect(await screen.findByRole("link", { name: "Mis series 6" })).toBeInTheDocument();
  expect(localStorage.getItem("seguimiento")).toBe("[]");

  await userEvent.click(screen.getByRole("button", { name: "Salir de la demo" }));
  expect(localStorage.getItem("seguimiento-demo")).toBeNull();
});

test("si la demo no carga, avisa y deja reintentar", async () => {
  localStorage.removeItem("sesion");
  vi.mocked(fetch).mockRejectedValue(new Error("sin conexión"));
  abrir();
  await userEvent.click(screen.getByRole("button", { name: "Probar demo" }));
  expect(await screen.findByText(/no pudimos preparar la demo/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Probar demo" })).toBeEnabled();
});
