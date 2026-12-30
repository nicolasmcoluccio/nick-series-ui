import type { EstadoSeguimiento } from "../almacen/seguimiento";
import type { Episodio, Serie } from "../types";

export const yaSeEmitio = ({ airstamp }: Episodio, ahora = new Date()) => airstamp !== null && new Date(airstamp) <= ahora;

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
  return serie.status === "Ended" && total > 0 && vistos === total ? "vista" : "viendo";
}

export const codigoEpisodio = ({ season, number }: Episodio) => (number === null ? `T${season} especial` : `T${season} E${number}`);
