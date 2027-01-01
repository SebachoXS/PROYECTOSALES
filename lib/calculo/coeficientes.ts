import type Decimal from "decimal.js";
import { aDecimal } from "./decimal";

type EscenarioConCoeficientes = {
  tipoCoeficientes: string;
  aManual: { toString(): string } | null;
  bManual: { toString(): string } | null;
};

/**
 * Coeficientes a y b escritos en el escenario, para pasarlos al motor.
 * undefined si el escenario usa los calculados por mínimos cuadrados.
 */
export function coeficientesEntrada(escenario: EscenarioConCoeficientes): { a: Decimal; b: Decimal } | undefined {
  const { tipoCoeficientes, aManual, bManual } = escenario;
  if (tipoCoeficientes !== "MANUALES") return undefined;
  // La base lo impide con un CHECK; no se calcula en silencio con otros coeficientes.
  if (aManual === null || bManual === null) throw new Error("Faltan los coeficientes manuales del escenario.");
  return { a: aDecimal(aManual), b: aDecimal(bManual) };
}
