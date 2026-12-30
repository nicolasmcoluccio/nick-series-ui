import "../componentsStyles/header.css";
import logoNick from "../media/iconos/logo-nick-series.png";
import type { Serie } from "../types";
import BotonTema from "./BotonTema";
import SeriesFavoritas from "./SeriesFavoritas";

interface HeaderProps {
  favoritas: Serie[];
  onQuitarFavorita: (serie: Serie) => void;
  busqueda: string;
  onBuscar: (busqueda: string) => void;
}

function Header({ favoritas, onQuitarFavorita, busqueda, onBuscar }: HeaderProps) {
  return (
    <header className="encabezado">
      <div className="contenido">
        <a className="encabezado__logo" href="/">
          <img src={logoNick} alt="Nick Series, ir al inicio" />
        </a>
        <form className="encabezado__buscador" role="search" onSubmit={(e) => e.preventDefault()}>
          <input type="search" placeholder="Buscá una serie" aria-label="Buscar series" value={busqueda} onChange={(e) => onBuscar(e.target.value)} />
        </form>
        <div className="encabezado__acciones">
          <BotonTema />
          <SeriesFavoritas favoritas={favoritas} onQuitar={onQuitarFavorita} />
        </div>
      </div>
    </header>
  );
}

export default Header;
