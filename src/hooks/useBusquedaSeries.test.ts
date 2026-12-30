import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DEMORA_BUSQUEDA_MS, useBusquedaSeries } from "./useBusquedaSeries";

const respuesta = (name: string) => ({ ok: true, json: async () => [{ score: 1, show: { id: 1, name } }] });
const esperar = (ms = DEMORA_BUSQUEDA_MS) => act(() => vi.advanceTimersByTimeAsync(ms));
const fetchMock = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.useRealTimers());

const buscar = (inicial: string) => renderHook(({ q }) => useBusquedaSeries(q), { initialProps: { q: inicial } });

test("hace una sola llamada cuando se escribe rápido", async () => {
  fetchMock.mockResolvedValue(respuesta("Lost"));
  const { result, rerender } = buscar("l");
  rerender({ q: "lo" });
  rerender({ q: "lost" });
  await esperar();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result.current.series[0].name).toBe("Lost");
});

test("codifica los caracteres especiales", async () => {
  fetchMock.mockResolvedValue(respuesta("Law & Order"));
  buscar("law & order #1");
  await esperar();
  expect(fetchMock.mock.calls[0][0]).toMatch(/\?q=law%20%26%20order%20%231$/);
});

test("una respuesta vieja no pisa a la nueva", async () => {
  let resolverVieja!: (valor: unknown) => void;
  fetchMock.mockReturnValueOnce(new Promise((resolve) => (resolverVieja = resolve))).mockResolvedValueOnce(respuesta("Nueva"));
  const { result, rerender } = buscar("vieja");
  await esperar();
  rerender({ q: "nueva" });
  await esperar();
  resolverVieja(respuesta("Vieja"));
  await esperar();
  expect(result.current.series[0].name).toBe("Nueva");
});

test("no llama a la API sin texto y limpia los resultados", async () => {
  fetchMock.mockResolvedValue(respuesta("Lost"));
  const { result, rerender } = buscar("lost");
  await esperar();
  rerender({ q: "  " });
  await esperar();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result.current).toMatchObject({ series: [], estado: "inactiva" });
});

test("informa el error de la API y permite reintentar", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockResolvedValue({ ok: false, status: 429 });
  const { result } = buscar("lost");
  await esperar();
  expect(result.current.estado).toBe("error");

  fetchMock.mockResolvedValue(respuesta("Lost"));
  act(() => result.current.reintentar());
  await esperar();
  expect(result.current).toMatchObject({ estado: "lista", series: [{ name: "Lost" }] });
});
