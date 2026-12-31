import "../componentsStyles/footer.css";
import logoNick from "../media/iconos/logo-nick-series.png";

function Footer() {
  return (
    <footer className="pie">
      <div className="contenido">
        <img className="pie__logo" src={logoNick} loading="lazy" alt="" />
        <div className="pie__autor">
          <p>
            Hecho por{" "}
            <a href="https://github.com/nicolasmcoluccio" target="_blank" rel="noreferrer">
              Nicolás Coluccio
            </a>
          </p>
          <p className="pie__aclaracion">Proyecto personal sin fines comerciales. No tiene relación con Nickelodeon.</p>
        </div>
        <div className="pie__fuente">
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
            <img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" width={130} height={17} loading="lazy" alt="TMDB" />
          </a>
          <p>Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
