import { Link } from "react-router";
import "../componentsStyles/proximosEpisodios.css";
import type { SerieSeguida } from "../almacen/seguimiento";
import { traerEpisodios } from "../api/tvmaze";
import { usePeticion } from "../hooks/usePeticion";
import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
import type { Episodio, Serie } from "../types";
import { cuandoSale, formatearMomento } from "../utils/fechas";
import { codigoEpisodio, yaSeEmitio } from "../utils/progreso";

interface Proximo {
  serie: Serie;
  episodio: Episodio & { airstamp: string };
}

async function traerProximos(series: Serie[]): Promise<Proximo[]> {
  const respuestas = await Promise.allSettled(series.map(({ id }) => traerEpisodios(id)));
  return respuestas
    .flatMap((respuesta, i) => {
      // Si falla una serie, se muestran igual las demás.
      if (respuesta.status === "rejected") return [];
      const episodio = respuesta.value.find((candidato): candidato is Proximo["episodio"] => candidato.airstamp !== null && !yaSeEmitio(candidato));
      return episodio ? [{ serie: series[i], episodio }] : [];
    })
    .sort((a, b) => a.episodio.airstamp.localeCompare(b.episodio.airstamp));
}

/** Próximo episodio de cada serie que se está viendo. Si no hay ninguno, no ocupa lugar. */
function ProximosEpisodios({ seguidas }: { seguidas: SerieSeguida[] }) {
  // Las finalizadas no van a tener episodios nuevos.
  const series = seguidas.filter(({ estado, serie }) => estado === "viendo" && serie.status !== "Ended").map(({ serie }) => serie);
  const { datos } = usePeticion(series.map(({ id }) => id).join(), () => traerProximos(series));

  if (!datos?.length) return null;

  return (
    <section className="proximos">
      <h2>Próximos episodios</h2>
      <ul>
        {datos.map(({ serie, episodio }) => (
          <li key={serie.id}>
            <Link to={`/serie/${serie.id}`}>
              <img src={serie.image?.medium ?? imagenSerieSinImagen} alt="" />
              <span className="proximos__texto">
                <strong className="proximos__cuando">{cuandoSale(episodio.airstamp)}</strong>
                <strong>{serie.name}</strong>
                <span>
                  {codigoEpisodio(episodio)} · {formatearMomento(episodio.airstamp)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ProximosEpisodios;
