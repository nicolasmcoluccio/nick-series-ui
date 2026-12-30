export type Sesion = "personal" | "demo";

const CLAVE_SESION = "sesion";
const CLAVE_NOMBRE = "nombre";

/** Cada sesión guarda sus series aparte, así la demo no se mezcla con las propias. */
export const CLAVE_SEGUIMIENTO: Record<Sesion, string> = { personal: "seguimiento", demo: "seguimiento-demo" };

export function leerSesion(): Sesion | null {
  const guardada = localStorage.getItem(CLAVE_SESION);
  return guardada === "personal" || guardada === "demo" ? guardada : null;
}

export function guardarSesion(sesion: Sesion | null) {
  if (sesion) localStorage.setItem(CLAVE_SESION, sesion);
  else localStorage.removeItem(CLAVE_SESION);
}

export const leerNombre = () => localStorage.getItem(CLAVE_NOMBRE) ?? "";
export const guardarNombre = (nombre: string) => localStorage.setItem(CLAVE_NOMBRE, nombre);
