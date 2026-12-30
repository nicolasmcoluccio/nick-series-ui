import { useState } from "react";
import { Link } from "react-router";
import "../componentsStyles/misSeries.css";
import { ESTADOS_SEGUIMIENTO, type EstadoSeguimiento } from "../almacen/seguimiento";
import Aviso from "../components/Aviso";
import ProgresoTarjeta from "../components/ProgresoTarjeta";
import ProximosEpisodios from "../components/ProximosEpisodios";
import TarjetaSerie from "../components/TarjetaSerie";
import { useSeguimiento } from "../contexto/Seguimiento";
import { useTitulo } from "../hooks/useTitulo";

const SIN_SERIES: Record<EstadoSeguimiento, string> = {
  viendo: "No estás viendo ninguna serie. Cuando empieces una, cambiale el estado desde su página.",
  pendiente: "No tenés series pendientes. Buscá alguna y agregala con el botón +.",
  vista: "Todavía no terminaste ninguna serie.",
};

function MisSeries() {
  useTitulo("Mis series");
  const { seguidas } = useSeguimiento();
  const cantidad = (estado: EstadoSeguimiento) => seguidas.filter((seguida) => seguida.estado === estado).length;
  const [elegido, setElegido] = useState<EstadoSeguimiento>(() => ESTADOS_SEGUIMIENTO.find(({ valor }) => cantidad(valor) > 0)?.valor ?? "viendo");
  const visibles = seguidas.filter(({ estado }) => estado === elegido);

  return (
    <main className="contenido pagina">
      <h1 className="mis-series__titulo">Mis series</h1>
      {seguidas.length === 0 ? (
        <Aviso titulo="Acá todavía no hay nada" texto="Agregá las series que quieras ver y seguilas desde acá.">
          <Link className="boton boton--tinta" to="/">
            Buscar series
          </Link>
        </Aviso>
      ) : (
        <>
          <ProximosEpisodios seguidas={seguidas} />
          <div className="mis-series__estados" role="group" aria-label="Filtrar por estado">
            {ESTADOS_SEGUIMIENTO.map(({ valor, plural }) => (
              <button key={valor} type="button" aria-pressed={elegido === valor} onClick={() => setElegido(valor)}>
                {plural} <span>{cantidad(valor)}</span>
              </button>
            ))}
          </div>
          {visibles.length === 0 ? (
            <p>{SIN_SERIES[elegido]}</p>
          ) : (
            <ul className="grilla">
              {visibles.map((seguida) => (
                <TarjetaSerie key={seguida.serie.id} serie={seguida.serie}>
                  {elegido === "viendo" && <ProgresoTarjeta seguida={seguida} />}
                </TarjetaSerie>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

export default MisSeries;
