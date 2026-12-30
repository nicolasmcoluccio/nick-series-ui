import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { Serie } from "../types";
import ListaSeries, { SERIES_POR_TANDA } from "./ListaSeries";

const crear = (id: number, datos: Partial<Serie> = {}): Serie => ({ id, name: `Serie ${id}`, premiered: "2001-01-01", genres: [], status: "Ended", ended: null, rating: { average: null }, network: null, webChannel: null, image: null, summary: null, ...datos });
const SERIES = Array.from({ length: SERIES_POR_TANDA + 1 }, (_, i) => crear(i + 1, i === 0 ? { premiered: "1999-01-01" } : {}));

const mostrar = (props: Partial<Parameters<typeof ListaSeries>[0]> = {}) =>
  render(<ListaSeries titulo="Series" series={SERIES} estado="lista" onReintentar={() => {}} esFavorita={() => false} onAlternarFavorita={() => {}} {...props} />);
const tarjetas = () => screen.queryAllByRole("listitem");

test("muestra más series a pedido", async () => {
  mostrar();
  expect(tarjetas()).toHaveLength(SERIES_POR_TANDA);
  await userEvent.click(screen.getByRole("button", { name: "Ver más series" }));
  expect(tarjetas()).toHaveLength(SERIES.length);
  expect(screen.queryByRole("button", { name: "Ver más series" })).not.toBeInTheDocument();
});

test("filtra por año y al quitar los filtros limpia el campo y restaura la lista", async () => {
  const usuario = userEvent.setup();
  mostrar();
  const anio = screen.getByRole("spinbutton", { name: "Año de estreno" });
  await usuario.type(anio, "1999");
  expect(tarjetas()).toHaveLength(1);

  await usuario.clear(anio);
  expect(tarjetas()).toHaveLength(SERIES_POR_TANDA);

  await usuario.type(anio, "1990");
  expect(screen.getByRole("status")).toHaveTextContent("Ninguna serie cumple con esos filtros.");
  await usuario.click(screen.getByRole("button", { name: "Quitar filtros" }));
  expect(anio).toHaveValue(null);
  expect(tarjetas()).toHaveLength(SERIES_POR_TANDA);
});

test("ofrece reintentar cuando falla la carga", async () => {
  const onReintentar = vi.fn();
  mostrar({ series: [], estado: "error", onReintentar });
  await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(onReintentar).toHaveBeenCalledOnce();
});

test("la ficha muestra el resumen con formato pero sin código ejecutable", async () => {
  const summary = '<p>Una <b>gran</b> serie<img src="x" onerror="alert(1)"></p><script>alert(1)</script>';
  mostrar({ series: [crear(1, { name: "Lost", summary, genres: ["Drama", "Mystery"] })] });
  await userEvent.click(screen.getByRole("button", { name: "Lost" }));

  const ficha = screen.getByRole("dialog", { name: "Lost" });
  expect(within(ficha).getByText("gran").tagName).toBe("B");
  expect(within(ficha).getByText("Drama, Misterio")).toBeInTheDocument();
  expect(ficha.querySelector("script, [onerror]")).toBeNull();
});
