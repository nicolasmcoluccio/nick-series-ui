import "../componentsStyles/footer.css";
import logoNick from "../media/iconos/logo-nick-series.png";

function Footer() {
  return (
    <footer className="pie">
      <div className="contenido">
        <img className="pie__logo" src={logoNick} loading="lazy" alt="" />
        <p>
          Hecho por{" "}
          <a href="https://github.com/nicolasmcoluccio" target="_blank" rel="noreferrer">
            Nicolás Coluccio
          </a>
        </p>
        <p>
          Datos e imágenes de{" "}
          <a href="https://www.tvmaze.com/api" target="_blank" rel="noreferrer">
            TVMaze
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
