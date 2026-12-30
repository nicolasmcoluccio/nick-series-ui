/** Día de hoy (AAAA-MM-DD) en la zona horaria de quien mira. */
export function hoy(ahora = new Date()) {
  const dosCifras = (numero: number) => String(numero).padStart(2, "0");
  return `${ahora.getFullYear()}-${dosCifras(ahora.getMonth() + 1)}-${dosCifras(ahora.getDate())}`;
}

/** Formatea un día (AAAA-MM-DD) sin que la zona horaria lo corra. */
export const formatearDia = (dia: string) => new Date(`${dia}T00:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

export function cuandoSale(dia: string, ahora = new Date()) {
  const dias = (Date.parse(dia) - Date.parse(hoy(ahora))) / 86_400_000;
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Mañana";
  return `En ${dias} días`;
}
