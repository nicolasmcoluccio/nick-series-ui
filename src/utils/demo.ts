import type { SerieSeguida } from "../almacen/seguimiento";
import { traerDetalleSerie } from "../api/tvmaze";
import { estadoSegunProgreso } from "./progreso";

/** Series de ejemplo, con cuántos episodios figuran vistos. */
const EJEMPLOS = [
  { id: 82, vistos: 24 }, // Game of Thrones
  { id: 83, vistos: 40 }, // The Simpsons
  { id: 216, vistos: 30 }, // Rick and Morty
  { id: 431, vistos: 150 }, // Friends
  { id: 169, vistos: Infinity }, // Breaking Bad
  { id: 2993, vistos: 0 }, // Stranger Things
];

export const armarDemo = (): Promise<SerieSeguida[]> =>
  Promise.all(
    EJEMPLOS.map(async ({ id, vistos: cantidad }) => {
      const { serie, episodios } = await traerDetalleSerie(id);
      const vistos = episodios.slice(0, cantidad).map((episodio) => episodio.id);
      return { serie, vistos, estado: cantidad === 0 ? "pendiente" : estadoSegunProgreso(serie, episodios, vistos) };
    })
  );
