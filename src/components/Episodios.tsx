import { useMemo, useState } from "react";
import { useSeguimiento } from "../contexto/Seguimiento";
import type { Episodio, Serie } from "../types";
import { formatearDia } from "../utils/fechas";
import { calcularProgreso, yaSeEmitio } from "../utils/progreso";
import AvisoDeshacer from "./AvisoDeshacer";
import Confirmacion from "./Confirmacion";
import Progreso from "./Progreso";

const SIN_VISTOS: number[] = [];

/** Episodios que cambiaron solos al marcar o desmarcar otro. */
interface Arrastre {
  ids: number[];
  visto: boolean;
}

function textoArrastre({ ids, visto }: Arrastre) {
  const cuales = visto ? "anterior" : "siguiente";
  return `También ${visto ? "marcamos" : "desmarcamos"} ${ids.length === 1 ? `el ${cuales}` : `los ${ids.length} ${visto ? "anteriores" : "siguientes"}`}`;
}

function Episodios({ serie, episodios }: { serie: Serie; episodios: Episodio[] }) {
  const { buscarSeguida, marcarEpisodios } = useSeguimiento();
  const seguida = buscarSeguida(serie.id);
  const vistos = seguida?.vistos ?? SIN_VISTOS;
  const temporadas = useMemo(() => [...new Set(episodios.map(({ season }) => season))], [episodios]);
  // Arranca en la temporada que toca ver.
  const [temporada, setTemporada] = useState(() => calcularProgreso(episodios, vistos).siguiente?.season ?? temporadas[0]);

  const [confirmando, setConfirmando] = useState(false);
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);

  const visibles = episodios.filter(({ season }) => season === temporada);
  const emitidos = visibles.filter((episodio) => yaSeEmitio(episodio)).map(({ id }) => id);
  const temporadaVista = emitidos.length > 0 && emitidos.every((id) => vistos.includes(id));

  // Las series se ven en orden: al marcar uno se marcan los anteriores de la temporada, y al desmarcarlo, los siguientes.
  const marcarEnCadena = (id: number, visto: boolean) => {
    const posicion = emitidos.indexOf(id);
    const ids = (visto ? emitidos.slice(0, posicion) : emitidos.slice(posicion + 1)).filter((otro) => vistos.includes(otro) !== visto);
    marcarEpisodios(serie, episodios, [...ids, id], visto);
    setArrastre(ids.length > 0 ? { ids, visto } : null);
  };
  // Si después se cambió algo más, ya no corresponde deshacerlo.
  const sePuedeDeshacer = arrastre && seguida && arrastre.ids.every((id) => vistos.includes(id) === arrastre.visto);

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
                    <input type="checkbox" checked={vistos.includes(id)} disabled={!yaSeEmitio(episodio)} onChange={(e) => marcarEnCadena(id, e.target.checked)} />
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
          <div role="status">
            {sePuedeDeshacer && (
              <AvisoDeshacer
                key={`${arrastre.visto}-${arrastre.ids.join()}`}
                texto={textoArrastre(arrastre)}
                onDeshacer={() => {
                  marcarEpisodios(serie, episodios, arrastre.ids, !arrastre.visto);
                  setArrastre(null);
                }}
                onCerrar={() => setArrastre(null)}
              />
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Episodios;
