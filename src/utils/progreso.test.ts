import { expect, test } from "vitest";
import type { Episodio, Serie } from "../types";
import { calcularProgreso, estadoSegunProgreso } from "./progreso";

const AHORA = new Date("2020-06-01T00:00:00Z");
const episodio = (id: number, airstamp: string | null): Episodio => ({ id, name: `E${id}`, season: 1, number: id, airstamp, runtime: 40 });
const EPISODIOS = [episodio(1, "2020-01-01T00:00:00Z"), episodio(2, "2020-02-01T00:00:00Z"), episodio(3, "2020-03-01T00:00:00Z"), episodio(4, "2999-01-01T00:00:00Z"), episodio(5, null)];
const serie = (status: string) => ({ status }) as Serie;

const siguiente = (vistos: number[]) => calcularProgreso(EPISODIOS, vistos, AHORA).siguiente?.id;

test("cuenta solo los episodios emitidos", () => expect(calcularProgreso(EPISODIOS, [1, 4], AHORA)).toMatchObject({ total: 3, vistos: 1 }));
test("sigue el posterior al último visto", () => expect(siguiente([2])).toBe(3));
test("si no hay posteriores, vuelve al que se salteó", () => expect(siguiente([1, 3])).toBe(2));
test("al día no hay siguiente", () => expect(siguiente([1, 2, 3])).toBeUndefined());

test("solo pasa a vista si la serie terminó y se vio completa", () => {
  expect(estadoSegunProgreso(serie("Ended"), EPISODIOS, [1, 2, 3])).toBe("vista");
  expect(estadoSegunProgreso(serie("Ended"), EPISODIOS, [1, 2])).toBe("viendo");
  expect(estadoSegunProgreso(serie("Running"), EPISODIOS, [1, 2, 3])).toBe("viendo");
});
