const CLAVE = "pais";

/** País elegido a mano. Si no hay ninguno, se usa el de la conexión. */
export function leerPais(): string | null {
  const guardado = localStorage.getItem(CLAVE);
  return guardado && /^[A-Z]{2}$/.test(guardado) ? guardado : null;
}

export const guardarPais = (pais: string) => localStorage.setItem(CLAVE, pais);
