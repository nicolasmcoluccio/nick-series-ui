import DOMPurify from "dompurify";

interface ResumenProps {
  html: string | null;
  className?: string;
  /** Si tiene scroll propio, también se puede recorrer con el teclado. */
  desplazable?: boolean;
}

function Resumen({ html, className, desplazable }: ResumenProps) {
  if (!html) return <p>Esta serie todavía no tiene resumen.</p>;
  const accesible = desplazable ? { role: "region", "aria-label": "Resumen", tabIndex: 0 } : {};
  return <div className={className} lang="en" {...accesible} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />;
}

export default Resumen;
