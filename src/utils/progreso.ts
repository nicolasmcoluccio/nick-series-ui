import type { EstadoSeguimiento } from "../almacen/seguimiento";
import type { Episodio, Serie } from "../types";
import { hoy } from "./fechas";

export const yaSeEmitio = ({ emision }: Episodio, ahora = new Date()) => emision !== null && emision <= hoy(ahora);

export function calcularProgreso(episodios: Episodio[], idsVistos: number[], ahora = new Date()) {
  const vistos = new Set(idsVistos);
  const emitidos = episodios.filter((episodio) => yaSeEmitio(episodio, ahora));
  const ultimoVisto = emitidos.findLastIndex(({ id }) => vistos.has(id));

  return {
    total: emitidos.length,
    vistos: emitidos.filter(({ id }) => vistos.has(id)).length,
    /** El primero sin ver después del último visto. Si no hay, el primero que se haya salteado. */
    siguiente: emitidos.slice(ultimoVisto + 1).find(({ id }) => !vistos.has(id)) ?? emitidos.find(({ id }) => !vistos.has(id)),
  };
}

/** Una serie queda vista solo si terminó y se vieron todos sus episodios: si sigue en emisión, van a salir más. */
export function estadoSegunProgreso(serie: Serie, episodios: Episodio[], idsVistos: number[]): EstadoSeguimiento {
  const { total, vistos } = calcularProgreso(episodios, idsVistos);
  return serie.status === "finalizada" && total > 0 && vistos === total ? "vista" : "viendo";
}

export const codigoEpisodio = ({ season, number }: Episodio) => `T${season} E${number}`;
