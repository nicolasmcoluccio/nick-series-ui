import "../componentsStyles/footer.css";
import logoNick from "../media/iconos/logo-nick-series.png";
import logoTvMaze from "../media/iconos/logo-tvmaze-api.png";
import { Container, Row, Col } from "react-bootstrap";

export const Footer = () => {
  return (
    <footer id="contacto">
      <Container>
        <Row>
          <Col md={4} className="col-footer">
            <img id="logo-footer" src={logoNick} loading="lazy" alt="Logo Nick Series" />
          </Col>
          <Col md={4} className="col-footer pt-4">
            <h4>Enlaces</h4>
            <a href="#nosotros">Nosotros</a>
            <a href="#series">Series</a>
          </Col>
          <Col md={4} className="col-footer pt-4">
            <h4>Contacto</h4>
            <a href="https://github.com/nicolasmcoluccio" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </Col>
        </Row>
        <Row>
          <Col className="derechos-footer">
            <span>© 2023 Nick Series - Powered by</span>
            <a className="powered-footer" href="https://www.tvmaze.com/api/" target="_blank" rel="noreferrer">
              <img className="icon-powered" src={logoTvMaze} alt="TVMaze" />
            </a>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
