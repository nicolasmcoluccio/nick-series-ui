import { Link, useParams } from "react-router";
import "../componentsStyles/paginaSerie.css";
import { traerDetalleSerie } from "../api/tvmaze";
import Aviso from "../components/Aviso";
import DatosSerie from "../components/DatosSerie";
import Elenco from "../components/Elenco";
import Episodios from "../components/Episodios";
import Resumen from "../components/Resumen";
import SelectorEstado from "../components/SelectorEstado";
import { usePeticion } from "../hooks/usePeticion";
import { useTitulo } from "../hooks/useTitulo";
import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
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

  const { serie, episodios, elenco } = datos;

  return (
    <main>
      <section className="serie__banda">
        <div className="contenido">
          <img className="serie__poster" src={serie.image?.original ?? imagenSerieSinImagen} alt={serie.image ? `Póster de ${serie.name}` : "Sin imagen"} />
          <div>
            <Link className="enlace" to="/">
              Volver al inicio
            </Link>
            <h1>{serie.name}</h1>
            <DatosSerie serie={serie} />
            <SelectorEstado serie={serie} />
          </div>
        </div>
      </section>
      <div className="contenido pagina">
        <section>
          <h2>De qué se trata</h2>
          <Resumen className="serie__resumen" html={serie.summary} />
        </section>
        <Episodios key={serie.id} serie={serie} episodios={episodios} />
        <Elenco elenco={elenco} />
      </div>
    </main>
  );
}

export default PaginaSerie;
