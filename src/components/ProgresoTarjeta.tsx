import type { SerieSeguida } from "../almacen/seguimiento";
import { traerEpisodios } from "../api/tvmaze";
import { usePeticion } from "../hooks/usePeticion";
import Progreso from "./Progreso";

function ProgresoTarjeta({ seguida }: { seguida: SerieSeguida }) {
  const { datos, estado } = usePeticion(seguida.serie.id, () => traerEpisodios(seguida.serie.id));

  if (datos) return <Progreso episodios={datos} vistos={seguida.vistos} />;
  return <p className="tarjeta__datos">{estado === "cargando" ? "Cargando progreso..." : `${seguida.vistos.length} episodios vistos`}</p>;
}

export default ProgresoTarjeta;
