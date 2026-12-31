import { useMemo, useState } from "react";
import { useSeguimiento } from "../contexto/Seguimiento";
import type { Episodio, Serie } from "../types";
import { formatearDia } from "../utils/fechas";
import { calcularProgreso, yaSeEmitio } from "../utils/progreso";
import Confirmacion from "./Confirmacion";
import Progreso from "./Progreso";

const SIN_VISTOS: number[] = [];

function Episodios({ serie, episodios }: { serie: Serie; episodios: Episodio[] }) {
  const { buscarSeguida, marcarEpisodios } = useSeguimiento();
  const vistos = buscarSeguida(serie.id)?.vistos ?? SIN_VISTOS;
  const temporadas = useMemo(() => [...new Set(episodios.map(({ season }) => season))], [episodios]);
  // Arranca en la temporada que toca ver.
  const [temporada, setTemporada] = useState(() => calcularProgreso(episodios, vistos).siguiente?.season ?? temporadas[0]);

  const [confirmando, setConfirmando] = useState(false);

  const visibles = episodios.filter(({ season }) => season === temporada);
  const emitidos = visibles.filter((episodio) => yaSeEmitio(episodio)).map(({ id }) => id);
  const temporadaVista = emitidos.length > 0 && emitidos.every((id) => vistos.includes(id));

  const todos = episodios.filter((episodio) => yaSeEmitio(episodio));
  const idsTodos = todos.map(({ id }) => id);
  const faltan = idsTodos.filter((id) => !vistos.includes(id)).length;
  const serieVista = faltan === 0;
  const variasTemporadas = new Set(todos.map(({ season }) => season)).size > 1;

  const cantidad = (numero: number) => (numero === 1 ? "1 episodio" : `${numero} episodios`);
  const confirmacion = serieVista
    ? { titulo: "¿Desmarcar toda la serie?", texto: `Se va a borrar tu progreso en ${serie.name}: ${cantidad(todos.length)}.`, accion: "Desmarcar todo" }
    : {
        titulo: "¿Ya la viste toda?",
        texto: `En ${serie.name} te ${faltan === 1 ? "falta" : "faltan"} ${cantidad(faltan)}. Se ${faltan === 1 ? "va" : "van"} a marcar como ${faltan === 1 ? "visto" : "vistos"}.${todos.length < episodios.length ? " Los que todavía no se estrenaron quedan sin marcar." : ""}`,
        accion: "Marcar todo",
      };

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
            {variasTemporadas && (
              <button type="button" className="serie__toda enlace" onClick={() => setConfirmando(true)}>
                {serieVista ? "Desmarcar toda la serie" : "Marcar toda la serie como vista"}
              </button>
            )}
          </div>
          {confirmando && <Confirmacion {...confirmacion} onConfirmar={() => marcarEpisodios(serie, episodios, idsTodos, !serieVista)} onCerrar={() => setConfirmando(false)} />}
          <ol className="episodios">
            {visibles.map((episodio) => {
              const { id, number, name, emision, runtime } = episodio;
              return (
                <li key={id}>
                  <label>
                    <input type="checkbox" checked={vistos.includes(id)} disabled={!yaSeEmitio(episodio)} onChange={(e) => marcarEpisodios(serie, episodios, [id], e.target.checked)} />
                    <span className="episodios__numero">{number}</span>
                    <span className="episodios__nombre">{name}</span>
                    <span className="episodios__datos">
                      {emision ? formatearDia(emision) : "Sin fecha"}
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
