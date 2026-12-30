import { useMemo, useState } from "react";
import "../componentsStyles/plataformas.css";
import { leerPais, guardarPais } from "../almacen/pais";
import { detectarPais } from "../api/series";
import { usePeticion } from "../hooks/usePeticion";
import type { Plataforma, PlataformasPorPais } from "../types";

const nombres = new Intl.DisplayNames("es", { type: "region" });
const nombrePais = (pais: string) => nombres.of(pais) ?? pais;

interface PlataformasProps {
  idSerie: number;
  plataformas: PlataformasPorPais;
}

function Plataformas({ idSerie, plataformas }: PlataformasProps) {
  const [elegido, setElegido] = useState(leerPais);
  const { datos: detectado } = usePeticion("pais", detectarPais);
  const pais = elegido ?? detectado;

  const paises = useMemo(
    () => [...new Set([...Object.keys(plataformas), ...(pais ? [pais] : [])])].sort((a, b) => nombrePais(a).localeCompare(nombrePais(b), "es")),
    [plataformas, pais]
  );

  const elegir = (nuevo: string) => {
    guardarPais(nuevo);
    setElegido(nuevo);
  };

  if (Object.keys(plataformas).length === 0) {
    return (
      <section>
        <h2>Dónde verla</h2>
        <p className="plataformas__vacio">No encontramos plataformas que la tengan.</p>
      </section>
    );
  }

  const disponibles = pais ? plataformas[pais] : undefined;
  const grupos: [string, Plataforma[]][] = disponibles
    ? [
        ["Con suscripción", disponibles.suscripcion],
        ["Gratis", disponibles.gratis],
        ["Alquiler o compra", disponibles.compra],
      ]
    : [];

  return (
    <section>
      <div className="plataformas__titulo">
        <h2>Dónde verla</h2>
        {pais && (
          <select className="serie__temporada" aria-label="País" value={pais} onChange={(e) => elegir(e.target.value)}>
            {paises.map((codigo) => (
              <option key={codigo} value={codigo}>
                {nombrePais(codigo)}
              </option>
            ))}
          </select>
        )}
      </div>
      {!pais && <p role="status">Buscando tu país…</p>}
      {pais && !disponibles && <p className="plataformas__vacio">Por ahora no está en ninguna plataforma en {nombrePais(pais)}. Probá con otro país.</p>}
      <div className="plataformas">
        {grupos
          .filter(([, lista]) => lista.length > 0)
          .map(([titulo, lista]) => (
            <div key={titulo}>
              <h3>{titulo}</h3>
              <ul>
                {lista.map(({ nombre, logo }) => (
                  <li key={nombre}>
                    <img src={logo} alt="" width="44" height="44" loading="lazy" />
                    {nombre}
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
      <p className="plataformas__fuente">
        {/* TMDB pide nombrar a JustWatch. No da links directos a cada plataforma, solo a su propia página. */}
        Datos de JustWatch.{" "}
        {disponibles && (
          <a className="enlace" href={`https://www.themoviedb.org/tv/${idSerie}/watch?locale=${pais}`} target="_blank" rel="noreferrer">
            Ver links en TMDB
          </a>
        )}
      </p>
    </section>
  );
}

export default Plataformas;
