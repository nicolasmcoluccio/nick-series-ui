import type { ReactNode } from "react";
import { Link } from "react-router";
import { ESTADOS_SEGUIMIENTO } from "../almacen/seguimiento";
import { useSeguimiento } from "../contexto/Seguimiento";
import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
import type { Serie } from "../types";

interface TarjetaSerieProps {
  serie: Serie;
  /** Abre la ficha rápida. Sin esto, la tarjeta lleva a la página de la serie. */
  onVerFicha?: (serie: Serie) => void;
  children?: ReactNode;
}

function TarjetaSerie({ serie, onVerFicha, children }: TarjetaSerieProps) {
  const { buscarSeguida, cambiarEstado } = useSeguimiento();
  const seguida = buscarSeguida(serie.id);
  const estado = ESTADOS_SEGUIMIENTO.find(({ valor }) => valor === seguida?.estado);

  const contenido = (
    <>
      <img src={serie.image?.medium ?? imagenSerieSinImagen} alt="" loading="lazy" width={210} height={295} />
      <span className="tarjeta__nombre">{serie.name}</span>
    </>
  );

  return (
    <li className="tarjeta">
      {onVerFicha ? (
        <button type="button" className="tarjeta__abrir" onClick={() => onVerFicha(serie)}>
          {contenido}
        </button>
      ) : (
        <Link className="tarjeta__abrir" to={`/serie/${serie.id}`}>
          {contenido}
        </Link>
      )}
      {children || (
        <p className="tarjeta__datos">
          {serie.premiered?.slice(0, 4) ?? "Sin fecha"}
          {serie.rating.average !== null && <span aria-label={`Rating ${serie.rating.average}`}>★ {serie.rating.average}</span>}
        </p>
      )}
      {onVerFicha && (
        // Si ya está guardada abre la ficha, donde se cambia el estado: así no se quita sin querer.
        <button
          type="button"
          className={`tarjeta__guardar ${estado ? "tarjeta__guardar--lista" : ""}`}
          aria-label={estado ? `${serie.name} está en Mis series (${estado.etiqueta}). Cambiar` : `Agregar ${serie.name} a Mis series`}
          onClick={() => (estado ? onVerFicha(serie) : cambiarEstado(serie, "pendiente"))}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={estado ? "M4 12l5 5L18 6" : "M11 4v14M4 11h14"} />
          </svg>
        </button>
      )}
    </li>
  );
}

export default TarjetaSerie;
