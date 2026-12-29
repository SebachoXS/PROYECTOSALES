import type Decimal from "decimal.js";
import { calcularPresupuesto } from "./calcular";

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
  const resultado = calcularPresupuesto({ unidades, horizonte, participaciones });
  if (!resultado.listo) return { listo: false, motivos: resultado.motivos.map((m) => m.mensaje) };

  const { b, proyeccion } = resultado;
  return {
    listo: true,
    motivos: [],
    ecuacion: resultado.ecuacion,
    b,
    total: proyeccion.total,
    proyectados: proyeccion.periodos.map((p) => p.unidades.toNumber()),
  };
}
