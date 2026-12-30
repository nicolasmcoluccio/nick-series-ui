import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
});

test("muestra la bienvenida y el buscador", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /bienvenidos a nick series/i })).toBeInTheDocument();
  expect(screen.getByRole("searchbox", { name: /buscar series/i })).toBeInTheDocument();
});
