import { expect, test } from "vitest";
import type { Serie } from "../types";
import { aplicarFiltros, FILTROS_VACIOS, type Filtros } from "./filtros";

const serie = (id: number, name: string, datos: Partial<Serie>): Serie => ({
  id,
  name,
  genres: [],
  status: "Ended",
  premiered: null,
  ended: null,
  rating: { average: null },
  network: null,
  webChannel: null,
  image: null,
  summary: null,
  ...datos,
});

const SERIES = [
  serie(1, "Zeta", { genres: ["Drama"], premiered: "2010-12-20", ended: "2014-05-01", rating: { average: 7 } }),
  serie(2, "Alfa", { genres: ["Drama", "Crime"], premiered: "2012-01-01", ended: "2014-01-01" }),
  serie(3, "Beta", { genres: ["Comedy"], premiered: "2010-01-01", status: "To Be Determined", rating: { average: 9 } }),
];

const ids = (filtros: Partial<Filtros>) => aplicarFiltros(SERIES, { ...FILTROS_VACIOS, ...filtros }).map(({ id }) => id);

test("sin filtros devuelve todas en el orden original", () => expect(ids({})).toEqual([1, 2, 3]));
test("combina filtros", () => expect(ids({ genero: "Drama", anioEstreno: "2010", anioFin: "2014" })).toEqual([1]));
test("el año no coincide con el mes ni el día", () => expect(ids({ anioEstreno: "12" })).toEqual([]));
test("emisión incluye las series a confirmar", () => expect(ids({ estado: "emision" })).toEqual([3]));
test("mantiene el orden al filtrar", () => expect(ids({ genero: "Drama", orden: "nombre" })).toEqual([2, 1]));
test("por rating deja al final las que no tienen", () => expect(ids({ orden: "rating" })).toEqual([3, 1, 2]));
