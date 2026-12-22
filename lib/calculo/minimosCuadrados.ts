import Decimal from "decimal.js";
import type { Coeficientes, Sumatorias } from "./tipos";

// Precisión amplia para que a y b no pierdan dígitos; redondeo aritmético (Excel).
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

/** Decimales con que se muestran a y b. */
export const DECIMALES_COEFICIENTES = 4;

/**
 * Sumatorias n, ΣX, ΣY, ΣX², ΣXY con X = 1..n consecutiva.
 * @param unidades Y de cada período, en orden.
 */
export function calcularSumatorias(unidades: number[]): Sumatorias {
  let sumX = new Decimal(0);
  let sumY = new Decimal(0);
  let sumX2 = new Decimal(0);
  let sumXY = new Decimal(0);

  unidades.forEach((valor, indice) => {
    const x = new Decimal(indice + 1);
    const y = new Decimal(valor);
    sumX = sumX.plus(x);
    sumY = sumY.plus(y);
    sumX2 = sumX2.plus(x.times(x));
    sumXY = sumXY.plus(x.times(y));
  });

  return { n: new Decimal(unidades.length), sumX, sumY, sumX2, sumXY };
}

/**
 * Coeficientes de Y = a + bX:
 *   b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)
 *   a = (ΣY − b·ΣX) / n
 * Lanza un error si hay menos de 2 períodos o si el denominador es 0.
 */
export function calcularCoeficientes(unidades: number[]): Coeficientes {
  if (unidades.length < 2) {
    throw new Error("Se necesitan al menos 2 períodos para calcular la recta.");
  }

  const sumatorias = calcularSumatorias(unidades);
  const { n, sumX, sumY, sumX2, sumXY } = sumatorias;

  const denominador = n.times(sumX2).minus(sumX.times(sumX));
  if (denominador.isZero()) {
    throw new Error("No se puede calcular la recta: el denominador es 0.");
  }

  const b = n.times(sumXY).minus(sumX.times(sumY)).dividedBy(denominador);
  const a = sumY.minus(b.times(sumX)).dividedBy(n);

  return { sumatorias, a, b };
}

/**
 * Texto de un número con coma decimal, espacio fino (U+202F) como separador de
 * miles y sin ceros decimales sobrantes. Uso interno del motor.
 */
function textoNumero(valor: Decimal, decimales: number): string {
  const redondeado = valor.toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP);
  const [entero, fraccion] = redondeado.abs().toFixed().split(".");
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
  const signo = redondeado.isNegative() && !redondeado.isZero() ? "−" : "";
  return signo + conMiles + (fraccion ? `,${fraccion}` : "");
}

/** Ecuación de la recta, p. ej. "Y = 760 + 80X" o "Y = 120 − 20X". */
export function ecuacionTexto(a: Decimal, b: Decimal): string {
  const bRedondeado = b.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);
  const operador = bRedondeado.isNegative() && !bRedondeado.isZero() ? "−" : "+";
  return `Y = ${textoNumero(a, DECIMALES_COEFICIENTES)} ${operador} ${textoNumero(
    b.abs(),
    DECIMALES_COEFICIENTES,
  )}X`;
}

/**
 * Interpretación de la pendiente para el analista.
 * Supuesto: el signo de b se decide con b redondeado a 4 decimales (lo que se
 * muestra), para no decir "más" o "menos" cuando en pantalla aparece 0.
 */
export function interpretacion(a: Decimal, b: Decimal, unidad: string): string {
  const bRedondeado = b.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);

  if (bRedondeado.isZero()) {
    return `Las ventas se mantienen constantes en ${textoNumero(
      a,
      DECIMALES_COEFICIENTES,
    )} ${unidad} por período`;
  }

  const cantidad = textoNumero(b.abs(), DECIMALES_COEFICIENTES);
  const sentido = bRedondeado.isPositive() ? "más" : "menos";
  return `Cada período se venden en promedio ${cantidad} ${unidad} ${sentido}`;
}
