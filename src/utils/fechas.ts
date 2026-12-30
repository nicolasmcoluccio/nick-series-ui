const FORMATO: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

/** Formatea un día sin hora (AAAA-MM-DD) sin que la zona horaria lo corra. */
export const formatearDia = (dia: string) => new Date(`${dia}T00:00:00`).toLocaleDateString("es-AR", FORMATO);

/** Formatea un momento exacto en la zona horaria de quien mira. */
export const formatearMomento = (momento: string) => new Date(momento).toLocaleDateString("es-AR", FORMATO);

/** Cuenta días de calendario, no períodos de 24 horas: a las 23, algo que sale a la 1 es "Mañana". */
export function cuandoSale(momento: string, ahora = new Date()) {
  const inicioDelDia = (fecha: Date) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()).getTime();
  // Se redondea porque los días con cambio de hora no duran 24 horas.
  const dias = Math.round((inicioDelDia(new Date(momento)) - inicioDelDia(ahora)) / 86_400_000);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Mañana";
  return `En ${dias} días`;
}
