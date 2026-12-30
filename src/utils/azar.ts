/** Elige elementos distintos al azar, sin modificar la lista original. */
export function elegirAlAzar<T>(lista: T[], cantidad: number): T[] {
  const restantes = [...lista];
  const elegidos: T[] = [];
  while (elegidos.length < cantidad && restantes.length > 0) {
    elegidos.push(...restantes.splice(Math.floor(Math.random() * restantes.length), 1));
  }
  return elegidos;
}
