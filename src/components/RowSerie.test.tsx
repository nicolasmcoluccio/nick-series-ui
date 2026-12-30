import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import RowSerie from "./RowSerie";

test("muestra el resumen con formato pero sin código ejecutable", () => {
  const summary = '<p>Una <b>gran</b> serie<img src="x" onerror="alert(1)"></p><script>alert(1)</script>';
  const { container } = render(<RowSerie seriesFavoritas={[]} agregarSerie={() => {}} serie={{ id: 1, name: "Lost", genres: [], status: null, premiered: null, ended: null, rating: { average: null }, network: null, webChannel: null, image: null, summary }} />);
  expect(screen.getByText("gran").tagName).toBe("B");
  expect(container.querySelector("script, [onerror]")).toBeNull();
});
