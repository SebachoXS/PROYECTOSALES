"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  renumerar,
  validarFilas,
  validarParaCalculo,
  type ErroresFilaHistorico,
} from "@/lib/validaciones/historicos";

/** Una fila tal como viene de la tabla (texto sin validar). */
export type FilaHistoricoEntrada = { etiqueta: string; unidades: string };

export type ResultadoHistoricos = {
  ok: boolean;
  mensaje?: string;
  /** Errores por índice de fila. */
  erroresFilas?: Record<number, ErroresFilaHistorico>;
  error?: string;
  /** Avisos que no impiden guardar (p. ej. menos de 5 períodos). */
  avisos?: string[];
};

/**
 * Reemplaza los históricos del escenario en una transacción, asignando
 * X = 1..n en el orden de la tabla. No guarda nada si hay errores.
 */
export async function guardarHistoricos(
  escenarioId: string,
  filas: FilaHistoricoEntrada[],
): Promise<ResultadoHistoricos> {
  const validacion = validarFilas(filas);
  if (!validacion.ok) {
    return {
      ok: false,
      erroresFilas: validacion.errores,
      error: "Corrija las celdas marcadas; no se guardó nada.",
    };
  }

  const escenario = await prisma.escenario.findUnique({ where: { id: escenarioId } });
  if (!escenario) return { ok: false, error: "El escenario no existe." };

  const datos = renumerar(validacion.datos);
  try {
    await prisma.$transaction([
      prisma.ventaHistorica.deleteMany({ where: { escenarioId } }),
      prisma.ventaHistorica.createMany({
        data: datos.map(({ x, etiqueta, unidades }) => ({ escenarioId, x, etiqueta, unidades })),
      }),
    ]);
  } catch {
    return { ok: false, error: "No se pudieron guardar las ventas históricas." };
  }

  revalidatePath(`/escenarios/${escenarioId}`);
  revalidatePath(`/escenarios/${escenarioId}/historicos`);
  revalidatePath(`/empresas/${escenario.empresaId}`);
  return {
    ok: true,
    mensaje: `Se guardaron ${datos.length} períodos.`,
    avisos: validarParaCalculo(datos.map((d) => d.unidades)),
  };
}
