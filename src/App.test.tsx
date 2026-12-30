import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";

const show = (id: number, name: string, weight: number, average: number) => ({ id, name, weight, genres: [], status: "Ended", premiered: null, ended: null, rating: { average }, network: null, webChannel: null, image: null, summary: null });

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () => (url.includes("/search/") ? [{ score: 1, show: show(9, "Lost", 90, 8) }] : [show(1, "Poco vista", 10, 9), show(2, "Popular", 100, 7), show(3, "Popular y mejor", 100, 9)]),
    }))
  );
});

const nombres = () => screen.getAllByRole("listitem").map((tarjeta) => tarjeta.querySelector(".tarjeta__nombre")?.textContent);

test("arranca con las destacadas por popularidad y las reemplaza al buscar", async () => {
  render(<App />);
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
  render(<App />);
  const boton = screen.getByRole("button", { name: "Sorprendeme" });
  expect(boton).toBeDisabled();
  await screen.findByRole("button", { name: "Popular" });
  await userEvent.click(boton);
  expect(screen.getByRole("dialog", { name: /popular|poco vista/i })).toBeInTheDocument();
});

test("guarda y quita favoritas", async () => {
  render(<App />);
  const guardar = await screen.findByRole("button", { name: "Guardar Popular en Mis series" });
  await userEvent.click(guardar);
  expect(guardar).toHaveAttribute("aria-pressed", "true");
  expect(JSON.parse(localStorage.getItem("seriesFavoritas")!)).toMatchObject([{ id: 2 }]);

  await userEvent.click(guardar);
  expect(localStorage.getItem("seriesFavoritas")).toBe("[]");
});
