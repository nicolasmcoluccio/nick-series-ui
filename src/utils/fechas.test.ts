import { expect, test } from "vitest";
import { cuandoSale } from "./fechas";

// Sin zona horaria: son horas locales, así el test da igual en cualquier máquina.
const AHORA = new Date("2026-12-30T23:00:00");

test.each([
  ["2026-12-30T23:30:00", "Hoy"],
  ["2026-12-31T01:00:00", "Mañana"],
  ["2027-01-02T22:00:00", "En 3 días"],
])("%s es %s", (momento, esperado) => expect(cuandoSale(momento, AHORA)).toBe(esperado));
