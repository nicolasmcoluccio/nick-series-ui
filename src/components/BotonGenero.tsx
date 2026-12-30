import { useState } from "react";
import "../componentsStyles/footer.css";
import { NavDropdown } from "react-bootstrap";

const OPCIONES = [
  { valor: "Action", etiqueta: "Acción" },
  { valor: "Adventure", etiqueta: "Aventura" },
  { valor: "Anime", etiqueta: "Anime" },
  { valor: "Comedy", etiqueta: "Comedia" },
  { valor: "Drama", etiqueta: "Drama" },
  { valor: "Romance", etiqueta: "Romance" },
  { valor: "Crime", etiqueta: "Crimen" },
  { valor: "Thriller", etiqueta: "Thriller" },
  { valor: "Supernatural", etiqueta: "Sobrenatural" },
  { valor: "Science-Fiction", etiqueta: "Ciencia ficción" },
  { valor: "Children", etiqueta: "Niños" },
  { valor: "Family", etiqueta: "Familia" },
  { valor: "Fantasy", etiqueta: "Fantasia" },
  { valor: "History", etiqueta: "Historia" },
];

interface BotonGeneroProps {
  filtrarListaPorGenero: (valor: string) => void;
}

function BotonGenero({ filtrarListaPorGenero }: BotonGeneroProps) {
  const [titulo, setTitulo] = useState("Géneros");

  return (
    <div>
      <NavDropdown id="filtro-genero" title={titulo}>
        {OPCIONES.map(({ valor, etiqueta }) => (
          <NavDropdown.Item
            key={valor}
            onClick={() => {
              setTitulo(etiqueta);
              filtrarListaPorGenero(valor);
            }}
          >
            {etiqueta}
          </NavDropdown.Item>
        ))}
      </NavDropdown>
    </div>
  );
}

export default BotonGenero;
