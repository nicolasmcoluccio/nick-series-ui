import { Link } from "react-router";
import "../componentsStyles/fichaSerie.css";
import sinPoster from "../media/imagenes/sin-poster.svg";
import type { Serie } from "../types";
import DatosSerie from "./DatosSerie";
import Resumen from "./Resumen";
import SelectorEstado from "./SelectorEstado";
import Ventana from "./Ventana";

interface FichaSerieProps {
  serie: Serie;
  onCerrar: () => void;
}

function FichaSerie({ serie, onCerrar }: FichaSerieProps) {
  return (
    <Ventana titulo={serie.name} className="ficha" onCerrar={onCerrar}>
      <div className="ficha__cuerpo">
        <img
          className={serie.image ? undefined : "ficha__sin-poster"}
          src={serie.image?.original ?? sinPoster}
          alt={serie.image ? `Póster de ${serie.name}` : "Póster no disponible"}
          // Mientras carga la grande se ve la de la tarjeta, que ya está descargada.
          style={serie.image ? { backgroundImage: `url("${serie.image.medium}")` } : undefined}
        />
        <div className="ficha__texto">
          <h2>{serie.name}</h2>
          <DatosSerie serie={serie} />
          <Resumen className="ficha__resumen" serie={serie} desplazable />
          <div className="ficha__acciones">
            <SelectorEstado serie={serie} />
            <Link className="enlace" to={`/serie/${serie.id}`} onClick={onCerrar}>
              Ver episodios y elenco
            </Link>
          </div>
        </div>
      </div>
    </Ventana>
  );
}

export default FichaSerie;
