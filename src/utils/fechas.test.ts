import { expect, test } from "vitest";
import { cuandoSale } from "./fechas";

// Sin zona horaria: es hora local, así el test da igual en cualquier máquina.
const AHORA = new Date("2026-12-30T23:00:00");

test.each([
  ["2026-12-30", "Hoy"],
  ["2026-12-31", "Mañana"],
  ["2027-01-02", "En 3 días"],
])("%s es %s", (dia, esperado) => expect(cuandoSale(dia, AHORA)).toBe(esperado));
