import { useEffect, useRef, type ReactNode } from "react";
import "../componentsStyles/ventana.css";

interface VentanaProps {
  titulo: string;
  className: string;
  onCerrar: () => void;
  children: ReactNode;
}

/** Ventana modal nativa: el navegador se ocupa del foco y de cerrarla con Escape. Puede abrirse una dentro de otra: cada una atiende solo lo suyo. */
function Ventana({ titulo, className, onCerrar, children }: VentanaProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const ventana = ref.current;
    ventana?.showModal();
    return () => ventana?.close();
  }, []);

  return (
    <dialog ref={ref} className={`ventana ${className}`} aria-label={titulo} onCancel={(e) => e.target === e.currentTarget && onCerrar()} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <button type="button" className="ventana__cerrar" aria-label="Cerrar" onClick={onCerrar}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
      {children}
    </dialog>
  );
}

export default Ventana;
