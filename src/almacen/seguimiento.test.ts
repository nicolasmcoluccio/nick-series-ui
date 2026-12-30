import { beforeEach, expect, test } from "vitest";
import { guardarSeguidas, leerSeguidas } from "./seguimiento";

beforeEach(() => localStorage.clear());

test("conserva las favoritas de la versión anterior como pendientes", () => {
  localStorage.setItem("seriesFavoritas", JSON.stringify([{ id: 1, name: "Lost" }]));
  expect(leerSeguidas()).toEqual([{ serie: { id: 1, name: "Lost" }, estado: "pendiente", vistos: [] }]);
});

test("completa las series guardadas antes de que existiera el progreso", () => {
  localStorage.setItem("seguimiento", JSON.stringify([{ serie: { id: 1 }, estado: "viendo" }]));
  expect(leerSeguidas()).toEqual([{ serie: { id: 1 }, estado: "viendo", vistos: [] }]);
});

test("una lista vacía no vuelve a traer las favoritas viejas", () => {
  localStorage.setItem("seriesFavoritas", JSON.stringify([{ id: 1 }]));
  guardarSeguidas([]);
  expect(leerSeguidas()).toEqual([]);
});

test("si lo guardado está roto, arranca vacía", () => {
  localStorage.setItem("seguimiento", "{roto");
  expect(leerSeguidas()).toEqual([]);
});
