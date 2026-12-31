"use server";

import { revalidatePath } from "next/cache";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { registrarCalculo, textoRegistro } from "@/lib/datos/calculos";
import { prisma } from "@/lib/prisma";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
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
  const escenarioExistente = await prisma.escenario.findUnique({
    where: { id: escenarioId },
    select: { empresaId: true },
  });
  if (escenarioExistente) {
    await exigirAccesoEmpresa(escenarioExistente.empresaId);
  }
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
  let registro;
  try {
    registro = await prisma.$transaction(async (tx) => {
      const antes = await tx.lineaProducto.findMany({
        where: { escenarioId, parentId: null },
        orderBy: { orden: "asc" },
        select: { orden: true, nombre: true, participacion: true, precio: true },
      });
      await tx.lineaProducto.deleteMany({ where: { escenarioId, parentId: null } });
      await tx.lineaProducto.createMany({ data: datos.map((d) => ({ ...d, escenarioId })) });
      await registrarBitacora(tx, {
        accion: "GUARDAR_LINEAS",
        entidad: "ESCENARIO",
        entidadId: escenarioId,
        empresaId: escenario.empresaId,
        escenarioId,
        descripcion: `Líneas de producto de «${escenario.nombre}»: ${antes.length} → ${datos.length} líneas.`,
        datos: { antes, despues: datos },
      });
      return registrarCalculo(tx, escenarioId, "LINEAS");
    });
  } catch {
    return { ok: false, error: "No se pudieron guardar las líneas." };
  }

  revalidatePath(`/escenarios/${escenarioId}`, "layout");
  revalidatePath(`/empresas/${escenario.empresaId}`);
  revalidatePath("/empresas");
  return {
    ok: true,
    mensaje: `Se guardaron ${datos.length} líneas. ${textoRegistro(registro)}`,
    avisos: validarParticipacion(datos),
  };
}
