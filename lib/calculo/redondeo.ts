import Decimal from "decimal.js";

/**
 * Redondeo aritmético (HALF_UP, igual que REDONDEAR de Excel):
 * 2,5 → 3; 1 239,5 → 1 240; −2,5 → −3.
 * Nunca usar Math.round ni Number.prototype.toFixed en cálculos.
 */
export function redondearHalfUp(valor: Decimal.Value, decimales = 0): Decimal {
  return new Decimal(valor).toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP);
}
