import { useState } from "react";
import "../componentsStyles/seriesFavoritas.css";
import imagenSerieSinImagen from "../media/imagenes/serie-sin-imagen.png";
import type { Serie } from "../types";
import Ventana from "./Ventana";

interface SeriesFavoritasProps {
  favoritas: Serie[];
  onQuitar: (serie: Serie) => void;
}

function SeriesFavoritas({ favoritas, onQuitar }: SeriesFavoritasProps) {
  const [abierta, setAbierta] = useState(false);

  return (
    <>
      <button type="button" className="boton boton--tinta" onClick={() => setAbierta(true)}>
        Mis series <span className="contador">{favoritas.length}</span>
      </button>
      {abierta && (
        <Ventana titulo="Mis series" className="favoritas" onCerrar={() => setAbierta(false)}>
          <h2 className="favoritas__titulo">Mis series</h2>
          {favoritas.length === 0 ? (
            <p className="favoritas__vacia">Todavía no guardaste ninguna. Agregá las que quieras ver y las vas a encontrar acá.</p>
          ) : (
            <ul>
              {favoritas.map((serie) => (
                <li key={serie.id}>
                  <img src={serie.image?.medium ?? imagenSerieSinImagen} alt="" />
                  <strong>{serie.name}</strong>
                  <button type="button" className="favoritas__quitar" aria-label={`Quitar ${serie.name}`} onClick={() => onQuitar(serie)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Ventana>
      )}
    </>
  );
}

export default SeriesFavoritas;
