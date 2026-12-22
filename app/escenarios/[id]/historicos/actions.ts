"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

/** Una fila tal como viene de la tabla (texto sin validar). */
export type FilaHistoricoEntrada = { etiqueta: string; unidades: string };

export type ErroresFila = { etiqueta?: string; unidades?: string };

export type ResultadoHistoricos = {
  ok: boolean;
  mensaje?: string;
  /** Errores por índice de fila. */
  erroresFilas?: Record<number, ErroresFila>;
  error?: string;
};

/**
 * Reemplaza los históricos del escenario en una transacción, asignando
 * X = 1..n en el orden de la tabla.
 */
export async function guardarHistoricos(
  escenarioId: string,
  filas: FilaHistoricoEntrada[],
): Promise<ResultadoHistoricos> {
  // Validación mínima (la completa la agrega TI-04.2).
  const erroresFilas: Record<number, ErroresFila> = {};
  const datos = filas.map((fila, indice) => {
    const unidades = Number(fila.unidades.trim());
    if (fila.unidades.trim() === "" || !Number.isInteger(unidades) || unidades < 0) {
      erroresFilas[indice] = { unidades: "Ingrese un número entero mayor o igual a 0." };
    }
    return { x: indice + 1, etiqueta: fila.etiqueta.trim() || null, unidades };
  });
  if (Object.keys(erroresFilas).length > 0) {
    return { ok: false, erroresFilas, error: "Corrija las filas marcadas; no se guardó nada." };
  }

  const escenario = await prisma.escenario.findUnique({ where: { id: escenarioId } });
  if (!escenario) return { ok: false, error: "El escenario no existe." };

  await prisma.$transaction([
    prisma.ventaHistorica.deleteMany({ where: { escenarioId } }),
    prisma.ventaHistorica.createMany({ data: datos.map((d) => ({ ...d, escenarioId })) }),
  ]);

  revalidatePath(`/escenarios/${escenarioId}`);
  revalidatePath(`/escenarios/${escenarioId}/historicos`);
  revalidatePath(`/empresas/${escenario.empresaId}`);
  return { ok: true, mensaje: `Se guardaron ${datos.length} períodos.` };
}
