import { useMemo } from "react";
import "../componentsStyles/portada.css";
import type { Serie } from "../types";
import { elegirAlAzar } from "../utils/azar";

const CANTIDAD_POSTERS = 3;
// Las series llegan ordenadas por popularidad: el azar elige solo entre las más conocidas.
const CANTIDAD_CONOCIDAS = 80;

interface PortadaProps {
  series: Serie[];
  cargando: boolean;
  onVerFicha: (serie: Serie) => void;
}

function Portada({ series, cargando, onVerFicha }: PortadaProps) {
  const conocidas = useMemo(() => series.slice(0, CANTIDAD_CONOCIDAS), [series]);
  const elegidas = useMemo(() => elegirAlAzar(conocidas.filter(({ image }) => image), CANTIDAD_POSTERS), [conocidas]);

  return (
    <section className="portada">
      <div className="contenido">
        <div>
          <h1>¿Qué vemos hoy?</h1>
          <p>Buscá series, filtralas a tu gusto y guardá las que quieras ver. ¿No te decidís? Elegimos por vos.</p>
          <button type="button" className="boton" disabled={conocidas.length === 0} onClick={() => onVerFicha(elegirAlAzar(conocidas, 1)[0])}>
            Sorprendeme
          </button>
        </div>
        <div className="abanico">
          {cargando && Array.from({ length: CANTIDAD_POSTERS }, (_, i) => <span key={i} className="abanico__poster" />)}
          {elegidas.map((serie) => (
            <button key={serie.id} type="button" className="abanico__poster" aria-label={`Ver ficha de ${serie.name}`} onClick={() => onVerFicha(serie)}>
              <img src={serie.image?.medium} alt="" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Portada;
