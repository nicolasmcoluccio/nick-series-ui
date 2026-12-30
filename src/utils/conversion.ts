import type { SeguidaAnterior, SerieSeguida } from "../almacen/seguimiento";
import { convertirSerie, ErrorApi } from "../api/series";

/** Pasa las series guardadas con TVMaze a TMDB. Si la conexión falla, no convierte ninguna. */
export async function convertirSeguidas(anteriores: SeguidaAnterior[]) {
  const convertidas: SerieSeguida[] = [];
  const perdidas: string[] = [];

  // De a una, para no pasar el límite de pedidos de TVMaze.
  for (const { serie, estado, vistos } of anteriores) {
    try {
      const nueva = await convertirSerie(serie.id);
      convertidas.push({ serie: nueva.serie, estado, vistos: [...new Set(vistos.flatMap((id) => nueva.episodios[id] ?? []))] });
    } catch (error) {
      if (!(error instanceof ErrorApi && error.codigo === 404)) throw error;
      perdidas.push(serie.name);
    }
  }
  return { convertidas, perdidas };
}
