import "../componentsStyles/selectorEstado.css";
import { ESTADOS_SEGUIMIENTO } from "../almacen/seguimiento";
import { useSeguimiento } from "../contexto/Seguimiento";
import type { Serie } from "../types";

function SelectorEstado({ serie }: { serie: Serie }) {
  const { buscarSeguida, cambiarEstado, quitar } = useSeguimiento();
  const seguida = buscarSeguida(serie.id);

  if (!seguida) {
    return (
      <button type="button" className="boton" onClick={() => cambiarEstado(serie, "pendiente")}>
        Agregar a Mis series
      </button>
    );
  }

  return (
    <div className="selector">
      <div className="selector__estados" role="group" aria-label="Estado en Mis series">
        {ESTADOS_SEGUIMIENTO.map(({ valor, etiqueta }) => (
          <button key={valor} type="button" aria-pressed={seguida.estado === valor} onClick={() => cambiarEstado(serie, valor)}>
            {etiqueta}
          </button>
        ))}
      </div>
      <button type="button" className="selector__quitar" onClick={() => quitar(serie)}>
        Quitar
      </button>
    </div>
  );
}

export default SelectorEstado;
