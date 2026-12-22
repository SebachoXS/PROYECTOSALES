import Decimal from "decimal.js";

/** Separador de miles: espacio fino que no corta línea (U+202F). */
export const SEPARADOR_MILES = "\u202F";
/** Signo menos tipográfico. */
const MENOS = "−";

/**
 * Número con coma decimal y espacio fino como separador de miles.
 * Redondea HALF_UP a `decimales`. Con `sinCerosSobrantes` quita los ceros
 * finales (80,0000 → "80"; 14,3400 → "14,34").
 */
export function formatearDecimal(
  valor: Decimal.Value,
  decimales: number,
  opciones: { sinCerosSobrantes?: boolean } = {},
): string {
  const redondeado = new Decimal(valor).toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP);
  const texto = opciones.sinCerosSobrantes
    ? redondeado.abs().toFixed()
    : redondeado.abs().toFixed(decimales);
  const [entero, fraccion] = texto.split(".");
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, SEPARADOR_MILES);
  const signo = redondeado.isNegative() && !redondeado.isZero() ? MENOS : "";
  return signo + conMiles + (fraccion ? `,${fraccion}` : "");
}

/** Entero con separador de miles: 1240 → "1 240". */
export function formatearEntero(valor: Decimal.Value): string {
  return formatearDecimal(valor, 0);
}

/**
 * Importe en dólares con 2 decimales: 152262 → "152 262,00 USD".
 * Supuesto: la moneda se escribe después del importe.
 */
export function formatearUSD(valor: Decimal.Value): string {
  return `${formatearDecimal(valor, 2)} USD`;
}

const FORMATO_FECHA = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

/** Fecha y hora legibles: "22 dic 2026, 09:15". */
export function formatearFecha(fecha: Date): string {
  return FORMATO_FECHA.format(fecha);
}
