import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { SeguimientoProvider } from "../contexto/Seguimiento";
import type { Serie } from "../types";
import FichaSerie from "./FichaSerie";

const LOST: Serie = { id: 1, name: "Lost", genres: ["Drama", "Misterio"], status: "finalizada", premiered: null, ended: null, rating: { average: null }, canal: "ABC", image: null, summary: "Una <b>gran</b> serie", idiomaResumen: "en" };

test("muestra los datos y el resumen como texto, con su idioma", () => {
  render(
    <MemoryRouter>
      <SeguimientoProvider>
        <FichaSerie serie={LOST} onCerrar={() => {}} />
      </SeguimientoProvider>
    </MemoryRouter>
  );
  expect(screen.getByRole("dialog", { name: "Lost" })).toBeInTheDocument();
  expect(screen.getByText("Drama, Misterio")).toBeInTheDocument();
  expect(screen.getByText("Finalizada")).toBeInTheDocument();
  expect(screen.getByText("Una <b>gran</b> serie").parentElement).toHaveAttribute("lang", "en");
});
