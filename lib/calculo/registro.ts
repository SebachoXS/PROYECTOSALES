import { createHash } from "node:crypto";
import Decimal from "decimal.js";
import type { TipoCoeficientes } from "@/lib/constantes";
import { calcularPresupuesto } from "./calcular";
import { etiquetasProyectadas, NOMBRE_PERIODO_SINGULAR } from "./etiquetas";
import {
  calcularCoeficientesParesImpares,
  ecuacionTexto,
  interpretacion,
  pasoX,
  valorX,
} from "./minimosCuadrados";

/**
 * Método con que se calcula el resultado principal. Si cambia, cambia la
 * huella y los escenarios se recalculan.
 * - X_CONSECUTIVA: X = 1..n, igual que el Excel del curso (el actual). Se
 *   guarda además la comprobación por pares e impares.
 * - X_CENTRADA: pares e impares como resultado principal (solo en cálculos
 *   antiguos).
 */
export const METODO_ACTUAL = "X_CONSECUTIVA";

/** Decimales con que se guardan a, b y el valor exacto de la recta (columna DECIMAL(65,30)). */
export const DECIMALES_GUARDADOS = 30;

/** Todo lo que necesita un cálculo: datos del escenario y de la empresa. */
export type EntradaCalculo = {
  tipoPeriodo: string;
  horizonte: number;
  unidadMedida: string;
  moneda: string;
  /** Solo si el escenario usa a y b escritos por el analista (HU-11). */
  coeficientesManuales?: { a: Decimal.Value; b: Decimal.Value };
  /** Ventas en orden de X (1..n). */
  historicos: { x: number; etiqueta: string | null; unidades: number }[];
  /** Líneas del nivel principal en orden. */
  lineas: {
    orden: number;
    nombre: string;
    participacion: Decimal.Value;
    precio: Decimal.Value;
    /**
     * Solo para validar. Supuesto: no entran en la huella ni se copian en el
     * cálculo guardado, porque no cambian la ecuación ni la proyección.
     */
    subcategorias?: { nombre: string; participacion: Decimal.Value; precio: Decimal.Value }[];
  }[];
};

/** Cálculo listo para guardar: entradas copiadas y todos los resultados. */
export type CalculoPreparado = {
  huella: string;
  metodo: typeof METODO_ACTUAL;
  /** Distancia entre valores de X del método principal (1). */
  paso: 1;
  tipoPeriodo: string;
  horizonte: number;
  unidadMedida: string;
  moneda: string;
  n: number;
  sumX: Decimal;
  sumY: Decimal;
  sumX2: Decimal;
  sumXY: Decimal;
  a: Decimal;
  b: Decimal;
  tipoCoeficientes: TipoCoeficientes;
  ecuacion: string;
  interpretacion: string;
  total: Decimal;
  periodosValidos: number;
  advertencias: string[];
  /** Comprobación por pares e impares (X centrada, ΣX = 0); siempre de los históricos, aunque a y b sean manuales. */
  paresImpares: { paso: 1 | 2; sumX2: Decimal; sumXY: Decimal; a: Decimal; b: Decimal; ecuacion: string };
  historicos: {
    x: number;
    xCentrada: number;
    etiqueta: string | null;
    unidades: number;
    x2: Decimal;
    xy: Decimal;
  }[];
  lineas: { orden: number; nombre: string; participacion: Decimal; precio: Decimal }[];
  periodos: {
    x: number;
    xCentrada: number;
    etiqueta: string;
    valorExacto: Decimal;
    unidades: Decimal;
    valida: boolean;
  }[];
};

const aGuardar = (valor: Decimal) => valor.toDecimalPlaces(DECIMALES_GUARDADOS, Decimal.ROUND_HALF_UP);

/**
 * SHA-256 de las entradas normalizadas. Dos cálculos con la misma huella
 * usaron exactamente los mismos datos, así que no se guarda uno repetido.
 */
export function huellaEntrada(entrada: EntradaCalculo): string {
  const normalizada = {
    metodo: METODO_ACTUAL,
    tipoPeriodo: entrada.tipoPeriodo,
    horizonte: entrada.horizonte,
    unidadMedida: entrada.unidadMedida,
    moneda: entrada.moneda,
    historicos: entrada.historicos.map((h) => [h.x, h.etiqueta ?? "", h.unidades]),
    lineas: entrada.lineas.map((l) => [
      l.orden,
      l.nombre,
      new Decimal(l.participacion).toFixed(2),
      new Decimal(l.precio).toFixed(2),
    ]),
    // Solo si son manuales: así no cambian las huellas ya guardadas.
    ...(entrada.coeficientesManuales && {
      coeficientesManuales: [
        new Decimal(entrada.coeficientesManuales.a).toFixed(4),
        new Decimal(entrada.coeficientesManuales.b).toFixed(4),
      ],
    }),
  };
  return createHash("sha256").update(JSON.stringify(normalizada)).digest("hex");
}

/**
 * Valida las entradas (CP-11 y CP-12) y, si se puede calcular, devuelve el
 * cálculo completo para guardarlo. Función pura: no toca la base de datos.
 */
export function prepararCalculo(
  entrada: EntradaCalculo,
): { listo: false; motivos: string[] } | { listo: true; calculo: CalculoPreparado } {
  const unidades = entrada.historicos.map((h) => h.unidades);
  // Una sola fuente de cálculo: valida (CP-11, CP-12, remanente) y proyecta con el motor.
  const resultado = calcularPresupuesto({
    unidades,
    horizonte: entrada.horizonte,
    coeficientesManuales: entrada.coeficientesManuales,
    lineas: entrada.lineas.map((l) => ({
      id: String(l.orden),
      nombre: l.nombre,
      participacion: l.participacion,
      precio: l.precio,
      subcategorias: l.subcategorias?.map((s, i) => ({ id: `${l.orden}.${i + 1}`, ...s })),
    })),
  });
  if (!resultado.listo) return { listo: false, motivos: resultado.motivos.map((m) => m.mensaje) };

  const n = unidades.length;
  const { sumatorias, a, b, proyeccion } = resultado;
  const centrado = calcularCoeficientesParesImpares(unidades);
  const etiquetas = etiquetasProyectadas(
    entrada.historicos.map((h) => h.etiqueta),
    entrada.horizonte,
  );
  const periodo = NOMBRE_PERIODO_SINGULAR[entrada.tipoPeriodo] ?? "período";

  return {
    listo: true,
    calculo: {
      huella: huellaEntrada(entrada),
      metodo: METODO_ACTUAL,
      paso: 1,
      tipoPeriodo: entrada.tipoPeriodo,
      horizonte: entrada.horizonte,
      unidadMedida: entrada.unidadMedida,
      moneda: entrada.moneda,
      n,
      sumX: sumatorias.sumX,
      sumY: sumatorias.sumY,
      sumX2: sumatorias.sumX2,
      sumXY: sumatorias.sumXY,
      a: aGuardar(a),
      b: aGuardar(b),
      tipoCoeficientes: resultado.tipoCoeficientes,
      ecuacion: ecuacionTexto(a, b),
      interpretacion: interpretacion(a, b, entrada.unidadMedida, periodo),
      total: proyeccion.total,
      periodosValidos: proyeccion.periodos.filter((p) => p.valida).length,
      advertencias: proyeccion.advertencias,
      paresImpares: {
        paso: pasoX(n),
        sumX2: centrado.sumatorias.sumX2,
        sumXY: centrado.sumatorias.sumXY,
        a: aGuardar(centrado.a),
        b: aGuardar(centrado.b),
        ecuacion: ecuacionTexto(centrado.a, centrado.b),
      },
      historicos: entrada.historicos.map((h) => {
        const x = new Decimal(h.x);
        return {
          x: h.x,
          xCentrada: valorX(h.x, n),
          etiqueta: h.etiqueta,
          unidades: h.unidades,
          x2: x.times(x),
          xy: x.times(h.unidades),
        };
      }),
      lineas: entrada.lineas.map((l) => ({
        orden: l.orden,
        nombre: l.nombre,
        participacion: new Decimal(l.participacion),
        precio: new Decimal(l.precio),
      })),
      periodos: proyeccion.periodos.map((p, k) => ({
        x: p.x,
        xCentrada: p.xCentrada,
        etiqueta: etiquetas[k],
        valorExacto: aGuardar(p.valorExacto),
        unidades: p.unidades,
        valida: p.valida,
      })),
    },
  };
}
