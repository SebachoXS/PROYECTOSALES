import Decimal from "decimal.js";
import type { Ajuste, Confiabilidad } from "./tipos";

export function clasificarR2(r2: Decimal): Confiabilidad {
  if (r2.greaterThanOrEqualTo(0.9)) return "ALTA";
  if (r2.greaterThanOrEqualTo(0.7)) return "MEDIA";
  return "BAJA";
}

export function calcularAjuste(unidades: number[]): Ajuste | null {
  const n = unidades.length;
  if (n < 2) return null;

  const ventas = unidades.map((unidad) => new Decimal(unidad));
  const sumX = new Decimal(n * (n + 1)).div(2);
  const sumY = ventas.reduce((suma, unidad) => suma.plus(unidad), new Decimal(0));
  const sumX2 = ventas.reduce(
    (suma, _unidad, indice) => suma.plus(new Decimal(indice + 1).pow(2)),
    new Decimal(0),
  );
  const sumY2 = ventas.reduce(
    (suma, unidad) => suma.plus(unidad.pow(2)),
    new Decimal(0),
  );
  const sumXY = ventas.reduce(
    (suma, unidad, indice) => suma.plus(new Decimal(indice + 1).times(unidad)),
    new Decimal(0),
  );

  const numerador = new Decimal(n).times(sumXY).minus(sumX.times(sumY)).pow(2);
  const denominador = new Decimal(n)
    .times(sumX2)
    .minus(sumX.pow(2))
    .times(new Decimal(n).times(sumY2).minus(sumY.pow(2)));

  if (denominador.isZero()) return null;

  const r2 = numerador.div(denominador);
  return { r2, confiabilidad: clasificarR2(r2) };
}

export function advertenciaAjuste(ajuste: Ajuste | null): string | null {
  if (ajuste?.confiabilidad !== "BAJA") return null;
  const r2 = ajuste.r2.toFixed(4).replace(".", ",");
  return `El ajuste es bajo (R² = ${r2}). Revise las ventas históricas antes de usar la proyección.`;
}
