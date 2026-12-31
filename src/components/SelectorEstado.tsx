import { useState } from "react";
import "../componentsStyles/selectorEstado.css";
import { ESTADOS_SEGUIMIENTO } from "../almacen/seguimiento";
import { useSeguimiento } from "../contexto/Seguimiento";
import type { Serie } from "../types";
import Confirmacion from "./Confirmacion";

function SelectorEstado({ serie }: { serie: Serie }) {
  const { buscarSeguida, cambiarEstado, quitar } = useSeguimiento();
  const [confirmando, setConfirmando] = useState(false);
  const seguida = buscarSeguida(serie.id);

  if (!seguida) {
    return (
      <button type="button" className="boton" onClick={() => cambiarEstado(serie, "pendiente")}>
        Agregar a Mis series
      </button>
    );
  }

  const { length } = seguida.vistos;

  return (
    <div className="selector">
      <div className="selector__estados" role="group" aria-label="Estado en Mis series">
        {ESTADOS_SEGUIMIENTO.map(({ valor, etiqueta }) => (
          <button key={valor} type="button" aria-pressed={seguida.estado === valor} onClick={() => cambiarEstado(serie, valor)}>
            {etiqueta}
          </button>
        ))}
      </div>
      <button type="button" className="selector__quitar" onClick={() => (length > 0 ? setConfirmando(true) : quitar(serie))}>
        Quitar
      </button>
      {confirmando && (
        <Confirmacion
          titulo="¿Quitar de Mis series?"
          texto={`Se va a borrar tu progreso en ${serie.name}: ${length === 1 ? "1 episodio visto" : `${length} episodios vistos`}.`}
          accion="Quitar serie"
          onConfirmar={() => quitar(serie)}
          onCerrar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}

export default SelectorEstado;
