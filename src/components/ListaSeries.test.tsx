import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import type { Serie } from "../types";
import ListaSeries from "./ListaSeries";

const serie = (id: number, name: string, premiered: string): Serie => ({ id, name, premiered, genres: [], status: "Ended", ended: null, rating: { average: null }, network: null, webChannel: null, image: null, summary: null });
const SERIES = [serie(1, "Uno", "2001-01-01"), serie(2, "Dos", "2002-01-01"), serie(3, "Tres", "2003-01-01")];

const titulos = () => screen.queryAllByRole("heading", { level: 4 }).map((h) => h.textContent);

test("filtrar vuelve a la primera página y quitar filtros limpia el año y la lista", async () => {
  const usuario = userEvent.setup();
  render(<ListaSeries series={SERIES} seriesFavoritas={[]} agregarSerie={() => {}} busquedaSerie="x" estadoBusqueda="lista" />);

  await usuario.click(screen.getByRole("button", { name: "2" }));
  expect(titulos()).toEqual(["Tres"]);

  const anio = screen.getByRole("spinbutton", { name: "Año de estreno" });
  await usuario.type(anio, "2001");
  expect(titulos()).toEqual(["Uno"]);

  await usuario.clear(anio);
  expect(titulos()).toEqual(["Uno", "Dos"]);

  await usuario.type(anio, "1990");
  expect(screen.getByRole("status")).toHaveTextContent("Ninguna serie cumple con esos filtros.");
  await usuario.click(screen.getByRole("button", { name: "Quitar filtros" }));
  expect(anio).toHaveValue(null);
  expect(titulos()).toEqual(["Uno", "Dos"]);
});
