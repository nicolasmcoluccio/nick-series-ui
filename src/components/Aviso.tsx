import type { ReactNode } from "react";

interface AvisoProps {
  titulo: string;
  texto: string;
  children?: ReactNode;
}

function Aviso({ titulo, texto, children }: AvisoProps) {
  return (
    <div className="aviso">
      <h3>{titulo}</h3>
      <p>{texto}</p>
      {children}
    </div>
  );
}

export default Aviso;
