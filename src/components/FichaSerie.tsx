import DOMPurify from "dompurify";
import "../componentsStyles/fichaSerie.css";
import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
import type { Serie } from "../types";
import { etiquetaEstado, etiquetaGenero } from "../utils/filtros";
import Ventana from "./Ventana";

interface FichaSerieProps {
  serie: Serie;
  esFavorita: boolean;
  onAlternarFavorita: (serie: Serie) => void;
  onCerrar: () => void;
}

const fecha = (valor: string) => new Date(`${valor}T00:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

function FichaSerie({ serie, esFavorita, onAlternarFavorita, onCerrar }: FichaSerieProps) {
  const datos = [
    ["Estado", serie.status && etiquetaEstado(serie.status)],
    ["Géneros", serie.genres.map(etiquetaGenero).join(", ")],
    ["Estreno", serie.premiered && fecha(serie.premiered)],
    ["Final", serie.ended && fecha(serie.ended)],
    ["Canal", serie.network?.name],
    ["Streaming", serie.webChannel?.name],
    ["Rating", serie.rating.average],
  ].filter(([, valor]) => valor);

  return (
    <Ventana titulo={serie.name} className="ficha" onCerrar={onCerrar}>
      <div className="ficha__cuerpo">
        <img src={serie.image?.original ?? imagenSerieSinImagen} alt={serie.image ? `Póster de ${serie.name}` : "Sin imagen"} />
        <div className="ficha__texto">
          <h2>{serie.name}</h2>
          <dl>
            {datos.map(([nombre, valor]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
          {serie.summary ? (
            <div className="ficha__resumen" lang="en" role="region" aria-label="Resumen" tabIndex={0} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(serie.summary) }} />
          ) : (
            <p>Esta serie todavía no tiene resumen.</p>
          )}
          <button type="button" className={`boton ${esFavorita ? "boton--tinta" : ""}`} onClick={() => onAlternarFavorita(serie)}>
            {esFavorita ? "Quitar de Mis series" : "Agregar a Mis series"}
          </button>
        </div>
      </div>
    </Ventana>
  );
}

export default FichaSerie;
