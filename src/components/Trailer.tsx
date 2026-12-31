import { useState, type MouseEvent } from "react";
import "../componentsStyles/trailer.css";
import type { Trailer as DatosTrailer } from "../types";
import Ventana from "./Ventana";

/** Celular, parado o acostado: el video quedaría muy chico dentro de la página. */
const CELULAR = "(max-width: 640px), (pointer: coarse) and (max-height: 540px)";

interface TrailerProps {
  nombreSerie: string;
  trailer: DatosTrailer | null;
}

function Trailer({ nombreSerie, trailer }: TrailerProps) {
  const [abierto, setAbierto] = useState(false);

  if (!trailer) {
    return (
      <a className="enlace" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${nombreSerie} serie tráiler`)}`} target="_blank" rel="noreferrer">
        Buscar tráiler en YouTube
      </a>
    );
  }

  // Si está en inglés, se piden subtítulos en español. Aparecen solo si el video los tiene.
  const parametros = new URLSearchParams({ autoplay: "1", rel: "0", hl: "es", ...(trailer.idioma !== "es" && { cc_load_policy: "1", cc_lang_pref: "es" }) });

  const direccion = `https://www.youtube.com/watch?v=${trailer.clave}`;

  // En celular se sigue el link, que abre la app de YouTube si está instalada. Con Ctrl o Cmd se respeta la pestaña nueva.
  const abrir = (evento: MouseEvent) => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || window.matchMedia?.(CELULAR).matches) return;
    evento.preventDefault();
    setAbierto(true);
  };

  return (
    <>
      <a className="boton boton--tinta" href={direccion} target="_blank" rel="noreferrer" onClick={abrir}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 1.8v12.4a1 1 0 0 0 1.5.9l10-6.2a1 1 0 0 0 0-1.8l-10-6.2A1 1 0 0 0 3 1.8z" />
        </svg>
        Ver tráiler
      </a>
      {abierto && (
        <Ventana titulo={`Tráiler de ${nombreSerie}`} className="trailer" onCerrar={() => setAbierto(false)}>
          {/* El video se carga recién al abrir la ventana, así YouTube no recibe nada de quien no lo mira. */}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.clave}?${parametros}`}
            title={trailer.nombre}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <a className="enlace" href={direccion} target="_blank" rel="noreferrer">
            Abrir en YouTube
          </a>
        </Ventana>
      )}
    </>
  );
}

export default Trailer;
