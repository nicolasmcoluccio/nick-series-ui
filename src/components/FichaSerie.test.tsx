import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { SeguimientoProvider } from "../contexto/Seguimiento";
import type { Serie } from "../types";
import FichaSerie from "./FichaSerie";

const LOST: Serie = { id: 1, name: "Lost", genres: ["Drama", "Mystery"], status: "Ended", premiered: null, ended: null, rating: { average: null }, network: null, webChannel: null, image: null, summary: '<p>Una <b>gran</b> serie<img src="x" onerror="alert(1)"></p><script>alert(1)</script>' };

test("traduce los datos y muestra el resumen con formato pero sin código ejecutable", () => {
  render(
    <MemoryRouter>
      <SeguimientoProvider>
        <FichaSerie serie={LOST} onCerrar={() => {}} />
      </SeguimientoProvider>
    </MemoryRouter>
  );
  const ficha = screen.getByRole("dialog", { name: "Lost" });
  expect(screen.getByText("Drama, Misterio")).toBeInTheDocument();
  expect(screen.getByText("Finalizada")).toBeInTheDocument();
  expect(screen.getByText("gran").tagName).toBe("B");
  expect(ficha.querySelector("script, [onerror]")).toBeNull();
});
