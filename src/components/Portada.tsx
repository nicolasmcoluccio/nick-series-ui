import "../componentsStyles/portada.css";
import logoNick from "../media/iconos/logo-nick-series.png";

function Portada() {
  return (
    <section className="portada">
      <div className="contenido">
        <div>
          <h1>¿Qué vemos hoy?</h1>
          <p>Buscá series, filtralas a tu gusto y guardá las que quieras ver.</p>
        </div>
        <img className="portada__logo" src={logoNick} alt="" width={1080} height={540} />
      </div>
    </section>
  );
}

export default Portada;
