import type { Serie } from "../types";
import { formatearDia } from "../utils/fechas";
import { etiquetaEstado, etiquetaGenero } from "../utils/filtros";

function DatosSerie({ serie }: { serie: Serie }) {
  const datos = [
    ["Estado", serie.status && etiquetaEstado(serie.status)],
    ["Géneros", serie.genres.map(etiquetaGenero).join(", ")],
    ["Estreno", serie.premiered && formatearDia(serie.premiered)],
    ["Final", serie.ended && formatearDia(serie.ended)],
    ["Canal", serie.network?.name],
    ["Streaming", serie.webChannel?.name],
    ["Rating", serie.rating.average],
  ].filter(([, valor]) => valor);

  return (
    <dl className="datos">
      {datos.map(([nombre, valor]) => (
        <div key={nombre}>
          <dt>{nombre}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export default DatosSerie;
