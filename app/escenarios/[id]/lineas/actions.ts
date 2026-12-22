"use server";

import Decimal from "decimal.js";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

/** Una fila tal como viene de la tabla (texto sin validar). */
export type FilaLineaEntrada = { nombre: string; participacion: string; precio: string };

export type ErroresFilaLinea = { nombre?: string; participacion?: string; precio?: string };

export type ResultadoLineas = {
  ok: boolean;
  mensaje?: string;
  /** Errores por índice de fila. */
  erroresFilas?: Record<number, ErroresFilaLinea>;
  error?: string;
  avisos?: string[];
};

function aDecimal(texto: string): Decimal | null {
  const limpio = texto.trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(limpio)) return null;
  return new Decimal(limpio);
}

/**
 * Reemplaza las líneas del nivel principal (parentId = null) del escenario en
 * una transacción. Participación y precio se guardan como Decimal.
 */
export async function guardarLineas(
  escenarioId: string,
  filas: FilaLineaEntrada[],
): Promise<ResultadoLineas> {
  // Validación mínima (la completa la agrega TI-06.2).
  const erroresFilas: Record<number, ErroresFilaLinea> = {};
  const datos = filas.map((fila, indice) => {
    const participacion = aDecimal(fila.participacion);
    const precio = aDecimal(fila.precio);
    const errores: ErroresFilaLinea = {};
    if (!fila.nombre.trim()) errores.nombre = "El nombre es obligatorio.";
    if (!participacion) errores.participacion = "Ingrese un porcentaje válido.";
    if (!precio) errores.precio = "Ingrese un precio válido.";
    if (Object.keys(errores).length > 0) erroresFilas[indice] = errores;
    return {
      nombre: fila.nombre.trim(),
      participacion: participacion?.toFixed() ?? "0",
      precio: precio?.toFixed() ?? "0",
      orden: indice + 1,
    };
  });
  if (Object.keys(erroresFilas).length > 0) {
    return { ok: false, erroresFilas, error: "Corrija las celdas marcadas; no se guardó nada." };
  }

  const escenario = await prisma.escenario.findUnique({ where: { id: escenarioId } });
  if (!escenario) return { ok: false, error: "El escenario no existe." };

  await prisma.$transaction([
    prisma.lineaProducto.deleteMany({ where: { escenarioId, parentId: null } }),
    prisma.lineaProducto.createMany({ data: datos.map((d) => ({ ...d, escenarioId })) }),
  ]);

  revalidatePath(`/escenarios/${escenarioId}`);
  revalidatePath(`/escenarios/${escenarioId}/lineas`);
  return { ok: true, mensaje: `Se guardaron ${datos.length} líneas.` };
}
