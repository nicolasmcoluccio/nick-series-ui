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

  const confirmarQuitar = () => {
    const { length } = seguida.vistos;
    if (length === 0 || window.confirm(`Se va a borrar tu progreso en ${serie.name} (${length} ${length === 1 ? "episodio visto" : "episodios vistos"}). ¿Querés quitarla?`)) quitar(serie);
  };

  return (
    <div className="selector">
      <div className="selector__estados" role="group" aria-label="Estado en Mis series">
        {ESTADOS_SEGUIMIENTO.map(({ valor, etiqueta }) => (
          <button key={valor} type="button" aria-pressed={seguida.estado === valor} onClick={() => cambiarEstado(serie, valor)}>
            {etiqueta}
          </button>
        ))}
      </div>
      <button type="button" className="selector__quitar" onClick={confirmarQuitar}>
        Quitar
      </button>
    </div>
  );
}

export default SelectorEstado;
