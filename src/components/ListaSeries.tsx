import { useEffect, useMemo, useState } from "react";
import "../componentsStyles/listaSeries.css";
import type { EstadoBusqueda } from "../hooks/useBusquedaSeries";
import type { Serie } from "../types";
import { aplicarFiltros, ESTADOS, FILTROS_VACIOS, GENEROS, type Filtros, type Orden } from "../utils/filtros";
import FichaSerie from "./FichaSerie";
import TarjetaSerie from "./TarjetaSerie";

export const SERIES_POR_TANDA = 24;

interface ListaSeriesProps {
  titulo: string;
  series: Serie[];
  estado: EstadoBusqueda;
  onReintentar: () => void;
  esFavorita: (serie: Serie) => boolean;
  onAlternarFavorita: (serie: Serie) => void;
}

function ListaSeries({ titulo, series, estado, onReintentar, esFavorita, onAlternarFavorita }: ListaSeriesProps) {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);
  const [cantidad, setCantidad] = useState(SERIES_POR_TANDA);
  const [serieAbierta, setSerieAbierta] = useState<Serie | null>(null);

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
          <option value="">Todos los géneros</option>
          {GENEROS.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        <select aria-label="Estado" value={filtros.estado} onChange={(e) => cambiarFiltro({ estado: e.target.value })}>
          <option value="">Cualquier estado</option>
          {ESTADOS.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        <input type="number" aria-label="Año de estreno" placeholder="Año de estreno" value={filtros.anioEstreno} onChange={(e) => cambiarFiltro({ anioEstreno: e.target.value })} />
        <input type="number" aria-label="Año de finalización" placeholder="Año de final" value={filtros.anioFin} onChange={(e) => cambiarFiltro({ anioFin: e.target.value })} />
        <select aria-label="Orden" value={filtros.orden} onChange={(e) => cambiarFiltro({ orden: e.target.value as Orden })}>
          <option value="">Orden sugerido</option>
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
          <div className="aviso">
            <h3>Se nos cortó la señal</h3>
            <p>No pudimos traer las series. Revisá tu conexión y probá otra vez.</p>
            <button type="button" className="boton boton--tinta" onClick={onReintentar}>
              Reintentar
            </button>
          </div>
        )}
        {estado === "lista" && series.length === 0 && (
          <div className="aviso">
            <h3>Acá no hay más que slime</h3>
            <p>No encontramos series con ese nombre. Probá con el título original o con menos palabras.</p>
          </div>
        )}
        {estado === "lista" && series.length > 0 && seriesFiltradas.length === 0 && (
          <div className="aviso">
            <h3>Acá no hay más que slime</h3>
            <p>Ninguna serie cumple con esos filtros.</p>
            <button type="button" className="boton boton--tinta" onClick={quitarFiltros}>
              Ver todas
            </button>
          </div>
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
            <TarjetaSerie key={serie.id} serie={serie} esFavorita={esFavorita(serie)} onAlternarFavorita={onAlternarFavorita} onVerFicha={setSerieAbierta} />
          ))}
        </ul>
      )}

      {estado !== "cargando" && cantidad < seriesFiltradas.length && (
        <button type="button" className="boton lista__mas" onClick={() => setCantidad((actual) => actual + SERIES_POR_TANDA)}>
          Ver más series
        </button>
      )}

      {serieAbierta && <FichaSerie serie={serieAbierta} esFavorita={esFavorita(serieAbierta)} onAlternarFavorita={onAlternarFavorita} onCerrar={() => setSerieAbierta(null)} />}
    </main>
  );
}

export default ListaSeries;
