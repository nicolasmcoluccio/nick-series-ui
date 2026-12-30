import "../componentsStyles/progreso.css";
import type { Episodio } from "../types";
import { calcularProgreso, codigoEpisodio } from "../utils/progreso";

function Progreso({ episodios, vistos }: { episodios: Episodio[]; vistos: number[] }) {
  const progreso = calcularProgreso(episodios, vistos);
  if (progreso.total === 0) return null;

  return (
    <div className="progreso">
      <progress max={progreso.total} value={progreso.vistos} aria-label="Episodios vistos" />
      <p>
        {progreso.vistos} de {progreso.total} vistos
      </p>
      <p>
        {progreso.siguiente ? (
          <>
            Sigue: <strong>{codigoEpisodio(progreso.siguiente)}</strong> {progreso.siguiente.name}
          </>
        ) : (
          "Estás al día"
        )}
      </p>
    </div>
  );
}

export default Progreso;
