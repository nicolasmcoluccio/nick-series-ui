import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import "../componentsStyles/listaSeries.css";
import type { EstadoBusqueda } from "../hooks/useBusquedaSeries";
import type { Serie } from "../types";
import { aplicarFiltros, ESTADOS, FILTROS_VACIOS, GENEROS, type Filtros, type Orden } from "../utils/filtros";
import Aviso from "./Aviso";
import TarjetaSerie from "./TarjetaSerie";

export const SERIES_POR_TANDA = 24;

interface ListaSeriesProps {
  titulo: string;
  series: Serie[];
  estado: EstadoBusqueda;
  onReintentar: () => void;
  filtros: Filtros;
  setFiltros: Dispatch<SetStateAction<Filtros>>;
  esFavorita: (serie: Serie) => boolean;
  onAlternarFavorita: (serie: Serie) => void;
  onVerFicha: (serie: Serie) => void;
}

function ListaSeries({ titulo, series, estado, onReintentar, filtros, setFiltros, esFavorita, onAlternarFavorita, onVerFicha }: ListaSeriesProps) {
  const [cantidad, setCantidad] = useState(SERIES_POR_TANDA);

  const seriesFiltradas = useMemo(() => aplicarFiltros(series, filtros), [series, filtros]);

  useEffect(() => {
    setCantidad(SERIES_POR_TANDA);
  }, [series, filtros]);

  const cambiarFiltro = (cambio: Partial<Filtros>) => setFiltros((actuales) => ({ ...actuales, ...cambio }));
  const quitarFiltros = () => setFiltros(({ orden }) => ({ ...FILTROS_VACIOS, orden }));
  const hayFiltros = Boolean(filtros.genero || filtros.estado || filtros.anioEstreno || filtros.anioFin);

  return (
    <main className="contenido lista">
      <h2>{titulo}</h2>

      <div className="filtros">
        <select aria-label="Género" value={filtros.genero} onChange={(e) => cambiarFiltro({ genero: e.target.value })}>
          <option value="">Género</option>
          {GENEROS.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        <select aria-label="Estado" value={filtros.estado} onChange={(e) => cambiarFiltro({ estado: e.target.value })}>
          <option value="">Estado</option>
          {ESTADOS.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        <input type="number" aria-label="Año de estreno" placeholder="Año de estreno" value={filtros.anioEstreno} onChange={(e) => cambiarFiltro({ anioEstreno: e.target.value })} />
        <input type="number" aria-label="Año de finalización" placeholder="Año de final" value={filtros.anioFin} onChange={(e) => cambiarFiltro({ anioFin: e.target.value })} />
        <select aria-label="Orden" value={filtros.orden} onChange={(e) => cambiarFiltro({ orden: e.target.value as Orden })}>
          <option value="">Orden</option>
          <option value="nombre">Por nombre</option>
          <option value="rating">Por rating</option>
        </select>
        {hayFiltros && (
          <button type="button" className="filtros__quitar" onClick={quitarFiltros}>
            Quitar filtros
          </button>
        )}
      </div>

      <div role="status">
        {estado === "cargando" && <span className="solo-lectores">Cargando series</span>}
        {estado === "error" && (
          <Aviso titulo="Se nos cortó la señal" texto="No pudimos traer las series. Revisá tu conexión y probá otra vez.">
            <button type="button" className="boton boton--tinta" onClick={onReintentar}>
              Reintentar
            </button>
          </Aviso>
        )}
        {estado === "lista" && series.length === 0 && (
          <Aviso titulo="Acá no hay más que slime" texto="No encontramos series con ese nombre. Probá con el título original o con menos palabras." />
        )}
        {estado === "lista" && series.length > 0 && seriesFiltradas.length === 0 && (
          <Aviso titulo="Acá no hay más que slime" texto="Ninguna serie cumple con esos filtros.">
            <button type="button" className="boton boton--tinta" onClick={quitarFiltros}>
              Ver todas
            </button>
          </Aviso>
        )}
      </div>

      {estado === "cargando" ? (
        <ul className="grilla" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="silueta" />
          ))}
        </ul>
      ) : (
        <ul className="grilla">
          {seriesFiltradas.slice(0, cantidad).map((serie) => (
            <TarjetaSerie key={serie.id} serie={serie} esFavorita={esFavorita(serie)} onAlternarFavorita={onAlternarFavorita} onVerFicha={onVerFicha} />
          ))}
        </ul>
      )}

      {estado !== "cargando" && cantidad < seriesFiltradas.length && (
        <button type="button" className="boton lista__mas" onClick={() => setCantidad((actual) => actual + SERIES_POR_TANDA)}>
          Ver más series
        </button>
      )}
    </main>
  );
}

export default ListaSeries;
