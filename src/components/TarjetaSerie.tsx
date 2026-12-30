import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
import type { Serie } from "../types";

interface TarjetaSerieProps {
  serie: Serie;
  esFavorita: boolean;
  onAlternarFavorita: (serie: Serie) => void;
  onVerFicha: (serie: Serie) => void;
}

function TarjetaSerie({ serie, esFavorita, onAlternarFavorita, onVerFicha }: TarjetaSerieProps) {
  return (
    <li className="tarjeta">
      <button type="button" className="tarjeta__abrir" onClick={() => onVerFicha(serie)}>
        <img src={serie.image?.medium ?? imagenSerieSinImagen} alt="" loading="lazy" width={210} height={295} />
        <span className="tarjeta__nombre">{serie.name}</span>
      </button>
      <p className="tarjeta__datos">
        {serie.premiered?.slice(0, 4) ?? "Sin fecha"}
        {serie.rating.average !== null && <span aria-label={`Rating ${serie.rating.average}`}>★ {serie.rating.average}</span>}
      </p>
      <button type="button" className="tarjeta__favorita" aria-pressed={esFavorita} aria-label={`Guardar ${serie.name} en Mis series`} onClick={() => onAlternarFavorita(serie)}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={esFavorita ? "M4 12l5 5L18 6" : "M11 4v14M4 11h14"} />
        </svg>
      </button>
    </li>
  );
}

export default TarjetaSerie;
