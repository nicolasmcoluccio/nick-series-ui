import { useTema } from "../hooks/useTema";

function BotonTema() {
  const { tema, alternarTema } = useTema();
  const etiqueta = tema === "noche" ? "Activar modo día" : "Activar modo noche";

  return (
    <button type="button" className="boton boton--tinta boton--redondo" aria-label={etiqueta} title={etiqueta} onClick={alternarTema}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {tema === "noche" ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
}

export default BotonTema;
