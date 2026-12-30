import { expect, test } from "vitest";
import { elegirAlAzar } from "./azar";

test("elige elementos distintos sin tocar la lista original", () => {
  const lista = [1, 2, 3, 4, 5];
  const elegidos = elegirAlAzar(lista, 3);
  expect(new Set(elegidos).size).toBe(3);
  expect(lista).toEqual([1, 2, 3, 4, 5]);
});

test("si pide más de los que hay, devuelve todos", () => expect(elegirAlAzar([1, 2], 3).sort()).toEqual([1, 2]));
