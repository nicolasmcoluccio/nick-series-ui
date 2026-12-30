import type { Serie } from "../types";

interface ResumenProps {
  serie: Serie;
  className?: string;
  /** Si tiene scroll propio, también se puede recorrer con el teclado. */
  desplazable?: boolean;
}

function Resumen({ serie, className, desplazable }: ResumenProps) {
  if (!serie.summary) return <p>Esta serie todavía no tiene resumen.</p>;
  const accesible = desplazable ? { role: "region", "aria-label": "Resumen", tabIndex: 0 } : {};
  return (
    <div className={className} lang={serie.idiomaResumen} {...accesible}>
      <p>{serie.summary}</p>
    </div>
  );
}

export default Resumen;
