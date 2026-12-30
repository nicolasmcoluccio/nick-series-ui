import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { SeguimientoProvider } from "../contexto/Seguimiento";
import type { Serie } from "../types";
import { FILTROS_VACIOS } from "../utils/filtros";
import ListaSeries, { SERIES_POR_TANDA } from "./ListaSeries";

const crear = (id: number, datos: Partial<Serie> = {}): Serie => ({ id, name: `Serie ${id}`, premiered: "2001-01-01", genres: [], status: "finalizada", ended: null, rating: { average: null }, canal: null, image: null, summary: null, idiomaResumen: "es", ...datos });
const SERIES = Array.from({ length: SERIES_POR_TANDA + 1 }, (_, i) => crear(i + 1, i === 0 ? { premiered: "1999-01-01" } : {}));

type Props = Parameters<typeof ListaSeries>[0];

function Lista(props: Partial<Props>) {
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  return <ListaSeries titulo="Series" series={SERIES} estado="lista" onReintentar={() => {}} onVerFicha={() => {}} filtros={filtros} setFiltros={setFiltros} {...props} />;
}

const mostrar = (props: Partial<Props> = {}) => render(<Lista {...props} />, { wrapper: SeguimientoProvider });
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
