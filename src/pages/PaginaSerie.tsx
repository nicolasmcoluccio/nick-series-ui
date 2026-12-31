import { Link, useParams } from "react-router";
import "../componentsStyles/paginaSerie.css";
import { traerDetalleSerie } from "../api/series";
import Aviso from "../components/Aviso";
import DatosSerie from "../components/DatosSerie";
import Elenco from "../components/Elenco";
import Episodios from "../components/Episodios";
import Plataformas from "../components/Plataformas";
import Resumen from "../components/Resumen";
import SelectorEstado from "../components/SelectorEstado";
import Trailer from "../components/Trailer";
import { usePeticion } from "../hooks/usePeticion";
import { useTitulo } from "../hooks/useTitulo";
import sinPoster from "../media/imagenes/sin-poster.svg";
import NoEncontrada from "./NoEncontrada";

function PaginaSerie() {
  const { id = "" } = useParams();
  const idValido = /^\d+$/.test(id);
  const { datos, estado, reintentar } = usePeticion(id, (signal) => (idValido ? traerDetalleSerie(Number(id), signal) : Promise.reject(new Error("Id inválido"))));
  useTitulo(datos?.serie.name);

  if (!idValido || estado === "inexistente") return <NoEncontrada />;

  if (estado === "error") {
    return (
      <main className="contenido pagina">
        <Aviso titulo="Se nos cortó la señal" texto="No pudimos traer esta serie. Revisá tu conexión y probá otra vez.">
          <button type="button" className="boton boton--tinta" onClick={reintentar}>
            Reintentar
          </button>
        </Aviso>
      </main>
    );
  }

  if (!datos) {
    return (
      <main>
        <section className="serie__banda">
          <div className="contenido" role="status">
            <span className="solo-lectores">Cargando serie</span>
            <div className="silueta serie__poster" />
          </div>
        </section>
        <div className="contenido pagina" />
      </main>
    );
  }

  // El navegador puede tener guardada por una hora una respuesta anterior, sin plataformas.
  const { serie, trailer, plataformas = {}, episodios, elenco } = datos;

  return (
    <main>
      <section className="serie__banda">
        <div className="contenido">
          <img className="serie__poster" src={serie.image?.original ?? sinPoster} alt={serie.image ? `Póster de ${serie.name}` : "Póster no disponible"} />
          <div>
            <Link className="enlace" to="/">
              Volver al inicio
            </Link>
            <h1>{serie.name}</h1>
            <DatosSerie serie={serie} />
            <div className="serie__acciones">
              <SelectorEstado serie={serie} />
              <Trailer nombreSerie={serie.name} trailer={trailer} />
            </div>
          </div>
        </div>
      </section>
      <div className="contenido pagina">
        <section>
          <h2>De qué se trata</h2>
          <Resumen className="serie__resumen" serie={serie} />
        </section>
        <Plataformas idSerie={serie.id} plataformas={plataformas} />
        <Episodios key={serie.id} serie={serie} episodios={episodios} />
        <Elenco elenco={elenco} />
      </div>
    </main>
  );
}

export default PaginaSerie;
