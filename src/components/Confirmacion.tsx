import "../componentsStyles/confirmacion.css";
import Ventana from "./Ventana";

interface ConfirmacionProps {
  titulo: string;
  texto: string;
  accion: string;
  onConfirmar: () => void;
  onCerrar: () => void;
}

function Confirmacion({ titulo, texto, accion, onConfirmar, onCerrar }: ConfirmacionProps) {
  const confirmar = () => {
    onConfirmar();
    onCerrar();
  };

  return (
    <Ventana titulo={titulo} className="confirmacion" onCerrar={onCerrar}>
      <div className="confirmacion__cuerpo">
        <h2>{titulo}</h2>
        <p>{texto}</p>
        <div className="confirmacion__acciones">
          <button type="button" className="boton" onClick={confirmar}>
            {accion}
          </button>
          <button type="button" className="boton boton--tinta" onClick={onCerrar}>
            Cancelar
          </button>
        </div>
      </div>
    </Ventana>
  );
}

export default Confirmacion;
