import "../componentsStyles/sectionListaSeries.css";
import { useState, useEffect, useMemo } from "react";
import type { Serie } from "../types";
import type { EstadoBusqueda } from "../hooks/useBusquedaSeries";
import { aplicarFiltros, ESTADOS, FILTROS_VACIOS, GENEROS, type Filtros, type Orden } from "../utils/filtros";
import RowSerie from "./RowSerie";
import "bootstrap/dist/css/bootstrap.min.css";
import { Container, Col, Pagination, Row, Button, ButtonGroup } from "react-bootstrap";

const SERIES_POR_PAGINA = 2;

interface ListaSeriesProps {
  series: Serie[];
  seriesFavoritas: Serie[];
  agregarSerie: (series: Serie[]) => void;
  busquedaSerie: string;
  estadoBusqueda: EstadoBusqueda;
}

function ListaSeries({ series, seriesFavoritas, agregarSerie, busquedaSerie, estadoBusqueda }: ListaSeriesProps) {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);
  const [paginaActual, setPaginaActual] = useState(1);

  const seriesFiltradas = useMemo(() => aplicarFiltros(series, filtros), [series, filtros]);

  useEffect(() => {
    setPaginaActual(1);
  }, [series, filtros]);

  const cambiarFiltro = (cambio: Partial<Filtros>) => setFiltros((actuales) => ({ ...actuales, ...cambio }));
  const alternarOrden = (orden: Orden) => cambiarFiltro({ orden: filtros.orden === orden ? "" : orden });

  const totalPaginas = Math.ceil(seriesFiltradas.length / SERIES_POR_PAGINA);
  const listaPaginada = seriesFiltradas.slice((paginaActual - 1) * SERIES_POR_PAGINA, paginaActual * SERIES_POR_PAGINA);

  return (
    <Container className="container-lista-series" id="series">
      <div className="titulo-buscador-series">
        <h3 style={{ textAlign: "center" }}>
          <span>Series</span>
        </h3>
      </div>
      {busquedaSerie && (
        <h3>
          <span>Estás buscando: {busquedaSerie}</span>
        </h3>
      )}

      <p role="status">
        {estadoBusqueda === "cargando" && "Buscando series..."}
        {estadoBusqueda === "error" && "No pudimos buscar las series. Probá de nuevo en unos segundos."}
        {estadoBusqueda === "lista" && series.length === 0 && "No encontramos series."}
        {estadoBusqueda === "lista" && series.length > 0 && seriesFiltradas.length === 0 && "Ninguna serie cumple con esos filtros."}
      </p>

      <Col>
        <Row className="filtros-row">
          <Col className="filtros-col" lg={7}>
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
            <input type="number" aria-label="Año de estreno" placeholder="Año estreno" value={filtros.anioEstreno} onChange={(e) => cambiarFiltro({ anioEstreno: e.target.value })} />
            <input type="number" aria-label="Año de finalización" placeholder="Año fin" value={filtros.anioFin} onChange={(e) => cambiarFiltro({ anioFin: e.target.value })} />
          </Col>
          <Col lg={2} className="filtros-col">
            <Button variant="danger" size="sm" onClick={() => setFiltros(FILTROS_VACIOS)}>
              Quitar filtros
            </Button>
          </Col>
          <Col lg={3} className="filtros-col">
            <p>Ordenar:</p>
            <ButtonGroup size="sm">
              <Button variant="secondary" active={filtros.orden === "nombre"} aria-pressed={filtros.orden === "nombre"} onClick={() => alternarOrden("nombre")}>
                Nombre
              </Button>
              <Button variant="secondary" active={filtros.orden === "rating"} aria-pressed={filtros.orden === "rating"} onClick={() => alternarOrden("rating")}>
                Rating
              </Button>
            </ButtonGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            {listaPaginada.map((serie) => (
              <RowSerie key={serie.id} seriesFavoritas={seriesFavoritas} agregarSerie={agregarSerie} serie={serie} />
            ))}
          </Col>
        </Row>
        <Row className="pagination-row-lista-serie">
          <Pagination size="sm">
            {Array.from({ length: totalPaginas }).map((_, index) => (
              <Pagination.Item key={index + 1} active={index + 1 === paginaActual} onClick={() => setPaginaActual(index + 1)}>
                {index + 1}
              </Pagination.Item>
            ))}
          </Pagination>
        </Row>
      </Col>
    </Container>
  );
}

export default ListaSeries;
