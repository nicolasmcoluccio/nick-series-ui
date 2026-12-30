const FORMATO: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

/** Formatea un día sin hora (AAAA-MM-DD) sin que la zona horaria lo corra. */
export const formatearDia = (dia: string) => new Date(`${dia}T00:00:00`).toLocaleDateString("es-AR", FORMATO);

/** Formatea un momento exacto en la zona horaria de quien mira. */
export const formatearMomento = (momento: string) => new Date(momento).toLocaleDateString("es-AR", FORMATO);
