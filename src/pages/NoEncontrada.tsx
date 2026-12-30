import { Link } from "react-router";
import Aviso from "../components/Aviso";
import { useTitulo } from "../hooks/useTitulo";

function NoEncontrada() {
  useTitulo("Página no encontrada");

  return (
    <main className="contenido pagina">
      <Aviso titulo="Acá no hay más que slime" texto="La página que buscás no existe o cambió de lugar.">
        <Link className="boton boton--tinta" to="/">
          Ir al inicio
        </Link>
      </Aviso>
    </main>
  );
}

export default NoEncontrada;
