"use server";

import { revalidatePath } from "next/cache";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { registrarCalculo, textoRegistro } from "@/lib/datos/calculos";
import { prisma } from "@/lib/prisma";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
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
  const escenarioExistente = await prisma.escenario.findUnique({
    where: { id: escenarioId },
    select: { empresaId: true },
  });
  if (escenarioExistente) {
    await exigirAccesoEmpresa(escenarioExistente.empresaId);
  }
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
  let registro;
  try {
    registro = await prisma.$transaction(async (tx) => {
      const antes = await tx.ventaHistorica.findMany({
        where: { escenarioId },
        orderBy: { x: "asc" },
        select: { x: true, etiqueta: true, unidades: true },
      });
      await tx.ventaHistorica.deleteMany({ where: { escenarioId } });
      await tx.ventaHistorica.createMany({
        data: datos.map(({ x, etiqueta, unidades }) => ({ escenarioId, x, etiqueta, unidades })),
      });
      await registrarBitacora(tx, {
        accion: "GUARDAR_HISTORICOS",
        entidad: "ESCENARIO",
        entidadId: escenarioId,
        empresaId: escenario.empresaId,
        escenarioId,
        descripcion: `Ventas históricas de «${escenario.nombre}»: ${antes.length} → ${datos.length} períodos.`,
        datos: { antes, despues: datos },
      });
      return registrarCalculo(tx, escenarioId, "HISTORICOS");
    });
  } catch {
    return { ok: false, error: "No se pudieron guardar las ventas históricas." };
  }

  revalidatePath(`/escenarios/${escenarioId}`, "layout");
  revalidatePath(`/empresas/${escenario.empresaId}`);
  revalidatePath("/empresas");
  return {
    ok: true,
    mensaje: `Se guardaron ${datos.length} períodos. ${textoRegistro(registro)}`,
    avisos: validarParaCalculo(datos.map((d) => d.unidades)),
  };
}
