import Decimal from "decimal.js";
import { formatearEntero } from "@/lib/formato";
import { valorX } from "./minimosCuadrados";
import { redondearHalfUp } from "./redondeo";
import type { PeriodoProyectado, Proyeccion } from "./tipos";

export const HORIZONTE_MINIMO = 1;
export const HORIZONTE_MAXIMO = 12;
/** A partir de este horizonte se advierte mayor incertidumbre. */
export const HORIZONTE_CONFIABLE = 6;

/**
 * Proyecta las unidades de los períodos n+1 … n+h con Y = a + bX, donde X
 * sigue la numeración centrada (n = 5: X = 3, 4, 5…; n = 6: X = 7, 9, 11…),
 * redondeadas HALF_UP a entero.
 * - Una proyección negativa se marca no válida, no entra al total y genera
 *   una advertencia (no se reemplaza por 0).
 * - El total suma las unidades ya redondeadas de los períodos válidos.
 * - Si h > 6 se agrega una advertencia de mayor incertidumbre.
 */
export function proyectar(
  a: Decimal.Value,
  b: Decimal.Value,
  n: number,
  h: number,
): Proyeccion {
  if (!Number.isInteger(h) || h < HORIZONTE_MINIMO || h > HORIZONTE_MAXIMO) {
    throw new Error(
      `El horizonte debe ser un entero entre ${HORIZONTE_MINIMO} y ${HORIZONTE_MAXIMO}; se recibió ${h}.`,
    );
  }
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`El número de períodos históricos debe ser un entero positivo; se recibió ${n}.`);
  }

  const coefA = new Decimal(a);
  const coefB = new Decimal(b);
  const periodos: PeriodoProyectado[] = [];
  const advertencias: string[] = [];
  let total = new Decimal(0);

  if (h > HORIZONTE_CONFIABLE) {
    advertencias.push(
      `Horizonte de ${h} períodos: más allá de ${HORIZONTE_CONFIABLE} la proyección tiene mayor incertidumbre.`,
    );
  }

  for (let x = n + 1; x <= n + h; x++) {
    const xCentrada = valorX(x, n);
    const valorExacto = coefA.plus(coefB.times(xCentrada));
    const unidades = redondearHalfUp(valorExacto);
    const valida = !unidades.isNegative() || unidades.isZero();

    if (valida) {
      total = total.plus(unidades);
    } else {
      advertencias.push(
        `El período ${x} da una proyección negativa (${formatearEntero(unidades)}): se marca como no válida y no entra al total.`,
      );
    }
    periodos.push({ x, xCentrada, valorExacto, unidades, valida });
  }

  return { periodos, total, advertencias };
}
