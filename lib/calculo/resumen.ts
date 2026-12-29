import type Decimal from "decimal.js";
import { validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import { calcularCoeficientes, ecuacionTexto } from "./minimosCuadrados";
import { proyectar } from "./proyeccion";

export type ResumenEscenario =
  | { listo: false; motivos: string[] }
  | {
      listo: true;
      motivos: [];
      ecuacion: string;
      b: Decimal;
      total: Decimal;
      /** Unidades proyectadas (redondeadas) de cada período. */
      proyectados: number[];
    };

/**
 * Resumen de un escenario para tarjetas y paneles: si se puede calcular
 * (CP-11 y CP-12) y, en ese caso, su ecuación y su proyección. Función pura.
 */
export function resumirEscenario(
  unidades: number[],
  participaciones: Decimal.Value[],
  horizonte: number,
): ResumenEscenario {
  const motivos = [
    ...validarParaCalculo(unidades),
    ...validarParticipacion(participaciones.map((participacion) => ({ participacion }))),
  ];
  if (motivos.length > 0) return { listo: false, motivos };

  const { a, b } = calcularCoeficientes(unidades);
  const proyeccion = proyectar(a, b, unidades.length, horizonte);
  return {
    listo: true,
    motivos: [],
    ecuacion: ecuacionTexto(a, b),
    b,
    total: proyeccion.total,
    proyectados: proyeccion.periodos.map((p) => p.unidades.toNumber()),
  };
}
