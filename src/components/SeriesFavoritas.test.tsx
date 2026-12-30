import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { Serie } from "../types";
import SeriesFavoritas from "./SeriesFavoritas";

const LOST: Serie = { id: 1, name: "Lost", genres: [], status: null, premiered: null, ended: null, rating: { average: null }, network: null, webChannel: null, image: null, summary: null };

test("abre la lista, permite quitar una serie y se cierra", async () => {
  const usuario = userEvent.setup();
  const onQuitar = vi.fn();
  render(<SeriesFavoritas favoritas={[LOST]} onQuitar={onQuitar} />);

  await usuario.click(screen.getByRole("button", { name: /mis series/i }));
  await usuario.click(screen.getByRole("button", { name: "Quitar Lost" }));
  expect(onQuitar).toHaveBeenCalledWith(LOST);

  await usuario.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
