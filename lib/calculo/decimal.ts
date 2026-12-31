import Decimal from "decimal.js";

/** Crea un Decimal (precisión 40, HALF_UP al redondear con redondearHalfUp). */
export const D = (valor: Decimal.Value): Decimal => new Decimal(valor);

/**
 * Convierte a decimal.js cualquier valor numérico, incluido el Decimal de
 * Prisma (que es otra clase): se pasa por su texto para no perder precisión.
 */
export function aDecimal(valor: Decimal.Value | { toString(): string }): Decimal {
  return valor instanceof Decimal ? valor : new Decimal(valor.toString());
}
