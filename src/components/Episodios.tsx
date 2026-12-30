import { useMemo, useState } from "react";
import type { Episodio } from "../types";
import { formatearMomento } from "../utils/fechas";

function Episodios({ episodios }: { episodios: Episodio[] }) {
  const temporadas = useMemo(() => [...new Set(episodios.map(({ season }) => season))], [episodios]);
  const [temporada, setTemporada] = useState(temporadas[0]);
  const visibles = episodios.filter(({ season }) => season === temporada);

  return (
    <section>
      <h2>Episodios</h2>
      {episodios.length === 0 ? (
        <p>Todavía no hay episodios anunciados.</p>
      ) : (
        <>
          <select className="serie__temporada" aria-label="Temporada" value={temporada} onChange={(e) => setTemporada(Number(e.target.value))}>
            {temporadas.map((numero) => (
              <option key={numero} value={numero}>
                Temporada {numero}
              </option>
            ))}
          </select>
          <ol className="episodios">
            {visibles.map(({ id, number, name, airstamp, runtime }) => (
              <li key={id}>
                <span className="episodios__numero">{number ?? "–"}</span>
                <span className="episodios__nombre" lang="en">
                  {name}
                </span>
                <span className="episodios__datos">
                  {airstamp ? formatearMomento(airstamp) : "Sin fecha"}
                  {runtime && ` · ${runtime} min`}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

export default Episodios;
