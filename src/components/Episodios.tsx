import { useMemo, useState } from "react";
import { useSeguimiento } from "../contexto/Seguimiento";
import type { Episodio, Serie } from "../types";
import { formatearMomento } from "../utils/fechas";
import { calcularProgreso, yaSeEmitio } from "../utils/progreso";
import Progreso from "./Progreso";

const SIN_VISTOS: number[] = [];

function Episodios({ serie, episodios }: { serie: Serie; episodios: Episodio[] }) {
  const { buscarSeguida, marcarEpisodios } = useSeguimiento();
  const vistos = buscarSeguida(serie.id)?.vistos ?? SIN_VISTOS;
  const temporadas = useMemo(() => [...new Set(episodios.map(({ season }) => season))], [episodios]);
  // Arranca en la temporada que toca ver.
  const [temporada, setTemporada] = useState(() => calcularProgreso(episodios, vistos).siguiente?.season ?? temporadas[0]);

  const visibles = episodios.filter(({ season }) => season === temporada);
  const emitidos = visibles.filter((episodio) => yaSeEmitio(episodio)).map(({ id }) => id);
  const temporadaVista = emitidos.length > 0 && emitidos.every((id) => vistos.includes(id));

  return (
    <section>
      <h2>Episodios</h2>
      {episodios.length === 0 ? (
        <p>Todavía no hay episodios anunciados.</p>
      ) : (
        <>
          {vistos.length > 0 && <Progreso episodios={episodios} vistos={vistos} />}
          <div className="serie__controles">
            <select className="serie__temporada" aria-label="Temporada" value={temporada} onChange={(e) => setTemporada(Number(e.target.value))}>
              {temporadas.map((numero) => (
                <option key={numero} value={numero}>
                  Temporada {numero}
                </option>
              ))}
            </select>
            {emitidos.length > 0 && (
              <button type="button" className="boton boton--tinta" onClick={() => marcarEpisodios(serie, episodios, emitidos, !temporadaVista)}>
                {temporadaVista ? "Desmarcar temporada" : "Marcar temporada como vista"}
              </button>
            )}
          </div>
          <ol className="episodios">
            {visibles.map((episodio) => {
              const { id, number, name, airstamp, runtime } = episodio;
              return (
                <li key={id}>
                  <label>
                    <input type="checkbox" checked={vistos.includes(id)} disabled={!yaSeEmitio(episodio)} onChange={(e) => marcarEpisodios(serie, episodios, [id], e.target.checked)} />
                    <span className="episodios__numero">{number ?? "–"}</span>
                    <span className="episodios__nombre" lang="en">
                      {name}
                    </span>
                    <span className="episodios__datos">
                      {airstamp ? formatearMomento(airstamp) : "Sin fecha"}
                      {runtime && ` · ${runtime} min`}
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}

export default Episodios;
