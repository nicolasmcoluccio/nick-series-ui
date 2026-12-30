import "../componentsStyles/seriesFavoritas.css";
import { useState } from "react";
import type { Serie } from "../types";
import RowSerie from "./RowSerie";
import { Button, Container, Col, Offcanvas } from "react-bootstrap";

interface SeriesFavoritasProps {
  seriesFavoritas: Serie[];
  agregarSerie: (series: Serie[]) => void;
}

function SeriesFavoritas({ seriesFavoritas, agregarSerie }: SeriesFavoritasProps) {
  // Hook para ver series favoritas
  const [show, setShow] = useState(false);

  return (
    <>
      <Button variant="primary" onClick={() => setShow(true)}>
        Mis series
      </Button>
      <Offcanvas show={show} onHide={() => setShow(false)} placement={"end"}>
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Mis series favoritas</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Container>
            <Col className="series-favoritas-col">
              {seriesFavoritas.map((serie) => {
                return <RowSerie key={serie.id} seriesFavoritas={seriesFavoritas} agregarSerie={agregarSerie} serie={serie} />;
              })}
            </Col>
          </Container>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}

export default SeriesFavoritas;
