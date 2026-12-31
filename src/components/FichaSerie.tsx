import { Link } from "react-router";
import "../componentsStyles/fichaSerie.css";
import type { Serie } from "../types";
import DatosSerie from "./DatosSerie";
import Poster from "./Poster";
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
        <Poster serie={serie} className="ficha__poster" />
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
