import { useState } from "react";
import { guardarSeguidas, leerAnteriores } from "../almacen/seguimiento";
import Aviso from "../components/Aviso";
import { usePeticion } from "../hooks/usePeticion";
import { convertirSeguidas } from "../utils/conversion";

/** Se muestra una sola vez, a quien ya tenía series guardadas con la API anterior. */
function Conversion({ onLista }: { onLista: () => void }) {
  const [anteriores] = useState(leerAnteriores);
  const { datos, estado, reintentar } = usePeticion("conversion", async (signal) => {
    const resultado = await convertirSeguidas(anteriores);
    if (!signal.aborted && resultado.perdidas.length === 0) {
      guardarSeguidas(resultado.convertidas);
      onLista();
    }
    return resultado;
  });

  return (
    <main className="contenido pagina" role="status">
      {estado === "cargando" && <Aviso titulo="Pasando tus series al español" texto="Es una sola vez y tarda unos segundos." />}
      {estado === "error" && (
        <Aviso titulo="Se nos cortó la señal" texto="No pudimos actualizar tus series, pero siguen guardadas. Revisá tu conexión y probá otra vez.">
          <button type="button" className="boton boton--tinta" onClick={reintentar}>
            Reintentar
          </button>
        </Aviso>
      )}
      {datos && datos.perdidas.length > 0 && (
        <Aviso titulo="Casi todo listo" texto={`Estas series no están en el catálogo nuevo: ${datos.perdidas.join(", ")}. Las demás conservan tu progreso.`}>
          <button
            type="button"
            className="boton boton--tinta"
            onClick={() => {
              guardarSeguidas(datos.convertidas);
              onLista();
            }}
          >
            Seguir
          </button>
        </Aviso>
      )}
    </main>
  );
}

export default Conversion;
