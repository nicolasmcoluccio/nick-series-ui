import { useEffect, useState } from "react";
import type { Serie } from "../types";

const CLAVE = "seriesFavoritas";

export function useFavoritas() {
  const [favoritas, setFavoritas] = useState<Serie[]>(() => JSON.parse(localStorage.getItem(CLAVE) ?? "[]") ?? []);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(favoritas));
  }, [favoritas]);

  const esFavorita = ({ id }: Serie) => favoritas.some((serie) => serie.id === id);

  /** Agrega la serie, o la quita si ya estaba. */
  const alternarFavorita = (serie: Serie) =>
    setFavoritas((actuales) => (actuales.some(({ id }) => id === serie.id) ? actuales.filter(({ id }) => id !== serie.id) : [...actuales, serie]));

  return { favoritas, esFavorita, alternarFavorita };
}
