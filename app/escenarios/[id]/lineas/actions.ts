"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  validarLineas,
  validarParticipacion,
  type ErroresFilaLinea,
} from "@/lib/validaciones/lineas";

/** Una fila tal como viene de la tabla (texto sin validar). */
export type FilaLineaEntrada = { nombre: string; participacion: string; precio: string };

export type ResultadoLineas = {
  ok: boolean;
  mensaje?: string;
  /** Errores por índice de fila. */
  erroresFilas?: Record<number, ErroresFilaLinea>;
  error?: string;
  /** Avisos que no impiden guardar (borrador): p. ej. la suma no es 100 %. */
  avisos?: string[];
};

/**
 * Reemplaza las líneas del nivel principal (parentId = null) del escenario en
 * una transacción. Se permite guardar con suma ≠ 100 % (borrador); el cálculo
 * queda bloqueado hasta que sume 100 %.
 */
export async function guardarLineas(
  escenarioId: string,
  filas: FilaLineaEntrada[],
): Promise<ResultadoLineas> {
  const validacion = validarLineas(filas);
  if (!validacion.ok) {
    return {
      ok: false,
      erroresFilas: validacion.errores,
      error: "Corrija las celdas marcadas; no se guardó nada.",
    };
  }

  const escenario = await prisma.escenario.findUnique({ where: { id: escenarioId } });
  if (!escenario) return { ok: false, error: "El escenario no existe." };

  const datos = validacion.datos.map((linea, indice) => ({ ...linea, orden: indice + 1 }));
  try {
    await prisma.$transaction([
      prisma.lineaProducto.deleteMany({ where: { escenarioId, parentId: null } }),
      prisma.lineaProducto.createMany({ data: datos.map((d) => ({ ...d, escenarioId })) }),
    ]);
  } catch {
    return { ok: false, error: "No se pudieron guardar las líneas." };
  }

  revalidatePath(`/escenarios/${escenarioId}`);
  revalidatePath(`/escenarios/${escenarioId}/lineas`);
  return {
    ok: true,
    mensaje: `Se guardaron ${datos.length} líneas.`,
    avisos: validarParticipacion(datos),
  };
}
