import Decimal from "decimal.js";
import { formatearDecimal } from "@/lib/formato";
import type { Coeficientes, Sumatorias } from "./tipos";

// Precisión amplia para que a y b no pierdan dígitos; redondeo aritmético (Excel).
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

/**
 * Decimales con que se muestran a y b: 2, con redondeo half-up (pedido del
 * ingeniero, 30/12/2026). El cálculo usa a y b exactos; solo se redondea al
 * mostrar y en la API. Con los casos de prueba las unidades no cambian.
 */
export const DECIMALES_COEFICIENTES = 2;

/** Sumatorias n, ΣX, ΣY, ΣX², ΣXY para los valores de X indicados. */
function sumar(unidades: number[], xDe: (periodo: number) => number): Sumatorias {
  let sumX = new Decimal(0);
  let sumY = new Decimal(0);
  let sumX2 = new Decimal(0);
  let sumXY = new Decimal(0);

  unidades.forEach((valor, indice) => {
    const x = new Decimal(xDe(indice + 1));
    const y = new Decimal(valor);
    sumX = sumX.plus(x);
    sumY = sumY.plus(y);
    sumX2 = sumX2.plus(x.times(x));
    sumXY = sumXY.plus(x.times(y));
  });

  return { n: new Decimal(unidades.length), sumX, sumY, sumX2, sumXY };
}

function exigirDosPeriodos(unidades: number[]) {
  if (unidades.length < 2) {
    throw new Error("Se necesitan al menos 2 períodos para calcular la recta.");
  }
}

// ---------------------------------------------------------------------------
// Método principal (igual que el Excel del curso): X = 1..n consecutiva.
// ---------------------------------------------------------------------------

/**
 * Sumatorias n, ΣX, ΣY, ΣX², ΣXY con X = 1..n consecutiva.
 * @param unidades Y de cada período, en orden.
 */
export function calcularSumatorias(unidades: number[]): Sumatorias {
  return sumar(unidades, (periodo) => periodo);
}

/**
 * Coeficientes de Y = a + bX con X = 1..n:
 *   b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)
 *   a = (ΣY − b·ΣX) / n
 * Lanza un error si hay menos de 2 períodos o si el denominador es 0.
 */
export function calcularCoeficientes(unidades: number[]): Coeficientes {
  exigirDosPeriodos(unidades);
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

// ---------------------------------------------------------------------------
// Comprobación por el método de pares e impares (indicado por el Product
// Owner): X se centra para que ΣX = 0. Da la misma recta y las mismas
// proyecciones; solo cambia dónde está X = 0.
// ---------------------------------------------------------------------------

/** Distancia entre valores de X centrada: 1 si n es impar, 2 si n es par. */
export function pasoX(n: number): 1 | 2 {
  return n % 2 === 0 ? 2 : 1;
}

/**
 * X centrada del período número `periodo` (1, 2, 3…) con n períodos:
 * - n impar: el período del medio es X = 0 (n = 5 → −2, −1, 0, 1, 2).
 * - n par: X de 2 en 2 (n = 6 → −5, −3, −1, 1, 3, 5).
 * Sigue la numeración en los períodos proyectados (n = 5 → 3, 4, 5…).
 */
export function valorX(periodo: number, n: number): number {
  const paso = pasoX(n);
  return paso * periodo - (paso * (n + 1)) / 2;
}

/**
 * Coeficientes con X centrada (ΣX = 0): b = ΣXY / ΣX², a = ΣY / n.
 */
export function calcularCoeficientesParesImpares(unidades: number[]): Coeficientes {
  exigirDosPeriodos(unidades);
  const n = unidades.length;
  const sumatorias = sumar(unidades, (periodo) => valorX(periodo, n));
  const b = sumatorias.sumXY.dividedBy(sumatorias.sumX2);
  const a = sumatorias.sumY.dividedBy(sumatorias.n);
  return { sumatorias, a, b };
}

// ---------------------------------------------------------------------------
// Textos
// ---------------------------------------------------------------------------

/** Coma decimal, separador de miles U+202F y sin ceros decimales sobrantes. */
function textoNumero(valor: Decimal, decimales: number): string {
  return formatearDecimal(valor, decimales, { sinCerosSobrantes: true });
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
 * Ecuación aplicada a un período, como en el Excel:
 * "Y = 760 + 80(6) = 760 + 480" o "Y = 120 − 20(6) = 120 − 120".
 */
export function ecuacionAplicada(a: Decimal.Value, b: Decimal.Value, x: number): string {
  const coefA = new Decimal(a);
  const coefB = new Decimal(b);
  // Texto coherente con lo que se ve: el producto usa b ya redondeado
  // (11,14 × 7 = 77,98). Las unidades proyectadas salen del cálculo exacto.
  const bMostrado = coefB.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);
  const negativo = bMostrado.isNegative();
  const operador = negativo ? "−" : "+";
  const textoA = textoNumero(coefA, DECIMALES_COEFICIENTES);
  const textoB = textoNumero(bMostrado.abs(), DECIMALES_COEFICIENTES);
  const producto = textoNumero(bMostrado.times(x).abs(), DECIMALES_COEFICIENTES);
  return `Y = ${textoA} ${operador} ${textoB}(${x}) = ${textoA} ${operador} ${producto}`;
}

/**
 * Interpretación de la pendiente para el analista. `periodo` es el nombre del
 * período en singular ("mes", "trimestre"…), como en el Excel.
 * Supuesto: el signo se decide con b redondeado a 2 decimales (lo que se
 * muestra), para no decir "más" o "menos" cuando en pantalla aparece 0.
 */
export function interpretacion(a: Decimal, b: Decimal, unidad: string, periodo = "período"): string {
  const bRedondeado = b.toDecimalPlaces(DECIMALES_COEFICIENTES, Decimal.ROUND_HALF_UP);

  if (bRedondeado.isZero()) {
    return `Las ventas se mantienen constantes en ${textoNumero(
      a,
      DECIMALES_COEFICIENTES,
    )} ${unidad} por ${periodo}`;
  }

  const cantidad = textoNumero(b.abs(), DECIMALES_COEFICIENTES);
  const sentido = bRedondeado.isPositive() ? "más" : "menos";
  return `Cada ${periodo} se venden en promedio ${cantidad} ${unidad} ${sentido}`;
}

/**
 * Recta equivalente en función del número de período (1, 2, 3…) de una recta
 * con X centrada: b' = b·paso y a' = a − b'·(n + 1)/2. Sirve para dibujar el
 * gráfico de cálculos antiguos hechos con X centrada.
 */
export function rectaPorPeriodo(a: Decimal.Value, b: Decimal.Value, n: number) {
  const bPeriodo = new Decimal(b).times(pasoX(n));
  const aPeriodo = new Decimal(a).minus(bPeriodo.times(n + 1).dividedBy(2));
  return { a: aPeriodo, b: bPeriodo };
}
