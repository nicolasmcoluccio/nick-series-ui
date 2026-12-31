import { useState } from "react";
import "../componentsStyles/poster.css";
import sinPoster from "../media/imagenes/sin-poster.svg";
import type { Serie } from "../types";
import Ventana from "./Ventana";

/** Póster de la serie. Al tocarlo se abre completo. */
function Poster({ serie, className }: { serie: Serie; className: string }) {
  const [abierto, setAbierto] = useState(false);

  if (!serie.image) {
    return (
      <div className={`poster poster--vacio ${className}`}>
        <img src={sinPoster} alt="Póster no disponible" />
      </div>
    );
  }

  // Mientras carga la grande se ve la de la tarjeta, que ya está descargada.
  const imagen = <img src={serie.image.original} alt={`Póster de ${serie.name}`} style={{ backgroundImage: `url("${serie.image.medium}")` }} />;

  return (
    <>
      <button type="button" className={`poster ${className}`} aria-label={`Ver completo el póster de ${serie.name}`} onClick={() => setAbierto(true)}>
        {imagen}
        <span className="poster__ampliar">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 2h4v4M14 2 9.5 6.5M6 14H2v-4M2 14l4.5-4.5" />
          </svg>
        </span>
      </button>
      {abierto && (
        <Ventana titulo={`Póster de ${serie.name}`} className="poster-completo" onCerrar={() => setAbierto(false)}>
          {imagen}
        </Ventana>
      )}
    </>
  );
}

export default Poster;
