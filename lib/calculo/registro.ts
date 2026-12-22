import { createHash } from "node:crypto";
import Decimal from "decimal.js";
import { validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import { calcularCoeficientes, ecuacionTexto, interpretacion } from "./minimosCuadrados";
import { proyectar } from "./proyeccion";

/** Decimales con que se guardan a, b y el valor exacto de la recta (columna DECIMAL(65,30)). */
export const DECIMALES_GUARDADOS = 30;

/** Todo lo que necesita un cálculo: datos del escenario y de la empresa. */
export type EntradaCalculo = {
  tipoPeriodo: string;
  horizonte: number;
  unidadMedida: string;
  moneda: string;
  /** Ventas en orden de X (1..n). */
  historicos: { x: number; etiqueta: string | null; unidades: number }[];
  /** Líneas del nivel principal en orden. */
  lineas: { orden: number; nombre: string; participacion: Decimal.Value; precio: Decimal.Value }[];
};

/** Cálculo listo para guardar: entradas copiadas y todos los resultados. */
export type CalculoPreparado = {
  huella: string;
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
  ecuacion: string;
  interpretacion: string;
  total: Decimal;
  periodosValidos: number;
  advertencias: string[];
  historicos: { x: number; etiqueta: string | null; unidades: number; x2: Decimal; xy: Decimal }[];
  lineas: { orden: number; nombre: string; participacion: Decimal; precio: Decimal }[];
  periodos: { x: number; valorExacto: Decimal; unidades: Decimal; valida: boolean }[];
};

const aGuardar = (valor: Decimal) => valor.toDecimalPlaces(DECIMALES_GUARDADOS, Decimal.ROUND_HALF_UP);

/**
 * SHA-256 de las entradas normalizadas. Dos cálculos con la misma huella
 * usaron exactamente los mismos datos, así que no se guarda uno repetido.
 */
export function huellaEntrada(entrada: EntradaCalculo): string {
  const normalizada = {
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
  const motivos = [
    ...validarParaCalculo(unidades),
    ...validarParticipacion(entrada.lineas.map((l) => ({ participacion: l.participacion }))),
  ];
  if (motivos.length > 0) return { listo: false, motivos };

  const { sumatorias, a, b } = calcularCoeficientes(unidades);
  const proyeccion = proyectar(a, b, unidades.length, entrada.horizonte);

  return {
    listo: true,
    calculo: {
      huella: huellaEntrada(entrada),
      tipoPeriodo: entrada.tipoPeriodo,
      horizonte: entrada.horizonte,
      unidadMedida: entrada.unidadMedida,
      moneda: entrada.moneda,
      n: unidades.length,
      sumX: sumatorias.sumX,
      sumY: sumatorias.sumY,
      sumX2: sumatorias.sumX2,
      sumXY: sumatorias.sumXY,
      a: aGuardar(a),
      b: aGuardar(b),
      ecuacion: ecuacionTexto(a, b),
      interpretacion: interpretacion(a, b, entrada.unidadMedida),
      total: proyeccion.total,
      periodosValidos: proyeccion.periodos.filter((p) => p.valida).length,
      advertencias: proyeccion.advertencias,
      historicos: entrada.historicos.map((h) => {
        const x = new Decimal(h.x);
        return { x: h.x, etiqueta: h.etiqueta, unidades: h.unidades, x2: x.times(x), xy: x.times(h.unidades) };
      }),
      lineas: entrada.lineas.map((l) => ({
        orden: l.orden,
        nombre: l.nombre,
        participacion: new Decimal(l.participacion),
        precio: new Decimal(l.precio),
      })),
      periodos: proyeccion.periodos.map((p) => ({
        x: p.x,
        valorExacto: aGuardar(p.valorExacto),
        unidades: p.unidades,
        valida: p.valida,
      })),
    },
  };
}
