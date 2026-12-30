import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import BotonTema from "./BotonTema";

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.tema;
});

test("cambia el tema y recuerda la elección", async () => {
  render(<BotonTema />);
  await userEvent.click(screen.getByRole("button", { name: "Activar modo noche" }));
  expect(document.documentElement.dataset.tema).toBe("noche");
  expect(localStorage.getItem("tema")).toBe("noche");

  await userEvent.click(screen.getByRole("button", { name: "Activar modo día" }));
  expect(document.documentElement.dataset.tema).toBe("dia");
  expect(localStorage.getItem("tema")).toBe("dia");
});

test("sin elección previa no guarda nada y respeta el tema inicial", () => {
  document.documentElement.dataset.tema = "noche";
  render(<BotonTema />);
  expect(screen.getByRole("button", { name: "Activar modo día" })).toBeInTheDocument();
  expect(localStorage.getItem("tema")).toBeNull();
});
