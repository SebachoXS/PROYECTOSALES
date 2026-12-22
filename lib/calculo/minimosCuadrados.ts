import Decimal from "decimal.js";
import { formatearDecimal } from "@/lib/formato";
import type { Coeficientes, Sumatorias } from "./tipos";

// Precisión amplia para que a y b no pierdan dígitos; redondeo aritmético (Excel).
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

/** Decimales con que se muestran a y b. */
export const DECIMALES_COEFICIENTES = 4;

/**
 * Método de pares e impares (indicado por el Product Owner): X se centra para
 * que ΣX = 0.
 * - n impar: el período del medio es X = 0 y X va de 1 en 1 (…, −2, −1, 0, 1, 2, …).
 * - n par (supuesto pendiente de confirmar): no hay período central; X va de
 *   2 en 2 (…, −5, −3, −1, 1, 3, 5, …).
 */
export function pasoX(n: number): 1 | 2 {
  return n % 2 === 0 ? 2 : 1;
}

/**
 * Valor de X del período número `periodo` (1, 2, 3…) cuando hay n períodos
 * históricos. También sirve para los períodos proyectados (periodo > n):
 * n = 5 → −2, −1, 0, 1, 2 y luego 3, 4, 5…; n = 6 → −5 … 5 y luego 7, 9, 11…
 */
export function valorX(periodo: number, n: number): number {
  const paso = pasoX(n);
  return paso * periodo - (paso * (n + 1)) / 2;
}

/**
 * Sumatorias n, ΣX, ΣY, ΣX², ΣXY con X centrada (ΣX = 0).
 * @param unidades Y de cada período, en orden.
 */
export function calcularSumatorias(unidades: number[]): Sumatorias {
  let sumX = new Decimal(0);
  let sumY = new Decimal(0);
  let sumX2 = new Decimal(0);
  let sumXY = new Decimal(0);
  const n = unidades.length;

  unidades.forEach((valor, indice) => {
    const x = new Decimal(valorX(indice + 1, n));
    const y = new Decimal(valor);
    sumX = sumX.plus(x);
    sumY = sumY.plus(y);
    sumX2 = sumX2.plus(x.times(x));
    sumXY = sumXY.plus(x.times(y));
  });

  return { n: new Decimal(unidades.length), sumX, sumY, sumX2, sumXY };
}

/**
 * Coeficientes de Y = a + bX con X centrada (ΣX = 0):
 *   b = ΣXY / ΣX²
 *   a = ΣY / n
 * Lanza un error si hay menos de 2 períodos.
 */
export function calcularCoeficientes(unidades: number[]): Coeficientes {
  if (unidades.length < 2) {
    throw new Error("Se necesitan al menos 2 períodos para calcular la recta.");
  }

  const sumatorias = calcularSumatorias(unidades);
  const { n, sumX, sumY, sumX2, sumXY } = sumatorias;

  if (!sumX.isZero() || sumX2.isZero()) {
    throw new Error("No se puede calcular la recta: X no quedó centrada en 0.");
  }

  const b = sumXY.dividedBy(sumX2);
  const a = sumY.dividedBy(n);

  return { sumatorias, a, b };
}

/** Coma decimal, separador de miles U+202F y sin ceros decimales sobrantes. */
function textoNumero(valor: Decimal, decimales: number): string {
  return formatearDecimal(valor, decimales, { sinCerosSobrantes: true });
}

/** Ecuación de la recta, p. ej. "Y = 1 000 + 80X" o "Y = 60 − 20X". */
export function ecuacionTexto(a: Decimal, b: Decimal): string {
  const bRedondeado = b.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);
  const operador = bRedondeado.isNegative() && !bRedondeado.isZero() ? "−" : "+";
  return `Y = ${textoNumero(a, DECIMALES_COEFICIENTES)} ${operador} ${textoNumero(
    b.abs(),
    DECIMALES_COEFICIENTES,
  )}X`;
}

/**
 * Recta equivalente en función del número de período (1, 2, 3…), para dibujar
 * el gráfico: Y = a' + b'·período, con b' = b·paso y a' = a − b'·(n + 1)/2.
 */
export function rectaPorPeriodo(a: Decimal.Value, b: Decimal.Value, n: number) {
  const bPeriodo = new Decimal(b).times(pasoX(n));
  const aPeriodo = new Decimal(a).minus(bPeriodo.times(n + 1).dividedBy(2));
  return { a: aPeriodo, b: bPeriodo };
}

/**
 * Interpretación de la pendiente para el analista. Con n par X avanza de 2 en
 * 2, así que el cambio por período es 2b; `paso` lo corrige.
 * Supuesto: el signo se decide con el valor redondeado a 4 decimales (lo que
 * se muestra), para no decir "más" o "menos" cuando en pantalla aparece 0.
 */
export function interpretacion(a: Decimal, b: Decimal, unidad: string, paso: 1 | 2 = 1): string {
  const porPeriodo = b.times(paso);
  const bRedondeado = porPeriodo.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);

  if (bRedondeado.isZero()) {
    return `Las ventas se mantienen constantes en ${textoNumero(
      a,
      DECIMALES_COEFICIENTES,
    )} ${unidad} por período`;
  }

  const cantidad = textoNumero(porPeriodo.abs(), DECIMALES_COEFICIENTES);
  const sentido = bRedondeado.isPositive() ? "más" : "menos";
  return `Cada período se venden en promedio ${cantidad} ${unidad} ${sentido}`;
}
