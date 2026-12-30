import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
});

test("al buscar oculta la portada", async () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /qué vemos hoy/i })).toBeInTheDocument();
  await userEvent.type(screen.getByRole("searchbox", { name: "Buscar series" }), "lost");
  expect(screen.queryByRole("heading", { name: /qué vemos hoy/i })).not.toBeInTheDocument();
});
