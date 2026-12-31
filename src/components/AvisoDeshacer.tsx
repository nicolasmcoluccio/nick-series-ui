import { useEffect, useRef } from "react";
import "../componentsStyles/avisoDeshacer.css";

const DURACION = 10_000;

interface AvisoDeshacerProps {
  texto: string;
  onDeshacer: () => void;
  onCerrar: () => void;
}

/** Aviso al pie de la pantalla que se va solo. Para que un aviso nuevo arranque de cero, dale otra `key`. */
function AvisoDeshacer({ texto, onDeshacer, onCerrar }: AvisoDeshacerProps) {
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useEffect(() => {
    const reloj = setTimeout(() => cerrar.current(), DURACION);
    return () => clearTimeout(reloj);
  }, []);

  return (
    <div className="aviso-deshacer">
      <span>{texto}</span>
      <button type="button" onClick={onDeshacer}>
        Deshacer
      </button>
    </div>
  );
}

export default AvisoDeshacer;
