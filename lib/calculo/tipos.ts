import type Decimal from "decimal.js";

/** Sumatorias del método de mínimos cuadrados, con X centrada (ΣX = 0). */
export type Sumatorias = {
  n: Decimal;
  sumX: Decimal;
  sumY: Decimal;
  sumX2: Decimal;
  sumXY: Decimal;
};

/** Coeficientes de la recta Y = a + bX, con precisión completa (sin redondear). */
export type Coeficientes = {
  sumatorias: Sumatorias;
  a: Decimal;
  b: Decimal;
};

/** Un período proyectado. */
export type PeriodoProyectado = {
  /** Número de período (n+1 … n+h). */
  x: number;
  /** Valor de X en la ecuación (método de pares e impares). */
  xCentrada: number;
  /** a + b·X sin redondear. */
  valorExacto: Decimal;
  /** valorExacto redondeado HALF_UP a entero. */
  unidades: Decimal;
  /** false si las unidades son negativas: no entra al total. */
  valida: boolean;
};

/** Resultado de la proyección de h períodos. */
export type Proyeccion = {
  periodos: PeriodoProyectado[];
  /** Suma de las unidades redondeadas de los períodos válidos. */
  total: Decimal;
  advertencias: string[];
};
