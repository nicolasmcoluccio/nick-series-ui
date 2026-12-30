import { useState } from "react";
import "../componentsStyles/footer.css";
import { NavDropdown } from "react-bootstrap";

const OPCIONES = [
  { valor: "In Development", etiqueta: "Desarrollo" },
  { valor: "Running - To Be Determined", etiqueta: "Emisión" },
  { valor: "Ended", etiqueta: "Finalizada" },
];

interface BotonEstadoProps {
  filtrarListaPorEstado: (valor: string) => void;
}

function BotonEstado({ filtrarListaPorEstado }: BotonEstadoProps) {
  const [titulo, setTitulo] = useState("Estado");

  return (
    <div>
      <NavDropdown id="filtro-estado" title={titulo}>
        {OPCIONES.map(({ valor, etiqueta }) => (
          <NavDropdown.Item
            key={valor}
            onClick={() => {
              setTitulo(etiqueta);
              filtrarListaPorEstado(valor);
            }}
          >
            {etiqueta}
          </NavDropdown.Item>
        ))}
      </NavDropdown>
    </div>
  );
}

export default BotonEstado;
