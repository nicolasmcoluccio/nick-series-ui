import { beforeEach, expect, test } from "vitest";
import { guardarSeguidas, leerAnteriores, leerSeguidas } from "./seguimiento";

beforeEach(() => localStorage.clear());

test("toma como pendientes las favoritas de la primera versión", () => {
  localStorage.setItem("seriesFavoritas", JSON.stringify([{ id: 1, name: "Lost" }]));
  expect(leerAnteriores()).toEqual([{ serie: { id: 1, name: "Lost" }, estado: "pendiente", vistos: [] }]);
});

test("completa las series guardadas antes de que existiera el progreso", () => {
  localStorage.setItem("seguimiento", JSON.stringify([{ serie: { id: 1 }, estado: "viendo" }]));
  expect(leerAnteriores()).toEqual([{ serie: { id: 1 }, estado: "viendo", vistos: [] }]);
});

test("una vez convertidas no se vuelven a convertir", () => {
  localStorage.setItem("seguimiento", JSON.stringify([{ serie: { id: 1 }, estado: "viendo" }]));
  guardarSeguidas([]);
  expect(leerAnteriores()).toEqual([]);
});

test("si lo guardado está roto, arranca vacía", () => {
  localStorage.setItem("series", "{roto");
  expect(leerSeguidas()).toEqual([]);
});
