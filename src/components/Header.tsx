import "../componentsStyles/header.css";
import { Link } from "react-router";
import logoNick from "../media/iconos/logo-nick-series.png";
import { useSeguimiento } from "../contexto/Seguimiento";
import BotonTema from "./BotonTema";

interface HeaderProps {
  busqueda: string;
  onBuscar: (busqueda: string) => void;
}

function Header({ busqueda, onBuscar }: HeaderProps) {
  const { seguidas } = useSeguimiento();

  return (
    <header className="encabezado">
      <div className="contenido">
        <Link className="encabezado__logo" to="/" onClick={() => onBuscar("")}>
          <img src={logoNick} alt="Nick Series, ir al inicio" />
        </Link>
        <form className="encabezado__buscador" role="search" onSubmit={(e) => e.preventDefault()}>
          <input type="search" placeholder="Buscá una serie" aria-label="Buscar series" value={busqueda} onChange={(e) => onBuscar(e.target.value)} />
        </form>
        <div className="encabezado__acciones">
          <BotonTema />
          <Link className="boton boton--tinta" to="/mis-series">
            Mis series <span className="contador">{seguidas.length}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
