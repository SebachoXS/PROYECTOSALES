"use server";

import { revalidatePath } from "next/cache";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { registrarCalculo, textoRegistro } from "@/lib/datos/calculos";
import { LineaAjenaError, sincronizarLineas } from "@/lib/datos/lineas";
import { prisma } from "@/lib/prisma";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
import {
  validarLineas,
  validarParticipacion,
  type ErroresFilaLinea,
} from "@/lib/validaciones/lineas";

/** Una fila tal como viene de la tabla (texto sin validar). Sin id es una fila nueva. */
export type FilaLineaEntrada = { id?: string; nombre: string; participacion: string; precio: string };

export type ResultadoLineas = {
  ok: boolean;
  mensaje?: string;
  /** Id de cada fila guardada, en el mismo orden en que se enviaron. */
  ids?: string[];
  /** Errores por índice de fila. */
  erroresFilas?: Record<number, ErroresFilaLinea>;
  error?: string;
  /** Avisos que no impiden guardar (borrador): p. ej. la suma no es 100 %. */
  avisos?: string[];
};

const SELECCION = { id: true, orden: true, nombre: true, participacion: true, precio: true } as const;

/**
 * Guarda las líneas del nivel principal (parentId = null) del escenario en
 * una transacción, conservando los id para no perder sus subcategorías. Se
 * permite guardar con suma ≠ 100 % (borrador); el cálculo queda bloqueado
 * hasta que sume 100 %.
 */
export async function guardarLineas(
  escenarioId: string,
  filas: FilaLineaEntrada[],
): Promise<ResultadoLineas> {
  return guardarNivel(escenarioId, null, filas);
}

/**
 * Guarda las subcategorías de una línea de primer nivel. Sin filas, la línea
 * se queda sin subcategorías y vuelve a usar su propio precio.
 */
export async function guardarSubcategorias(
  escenarioId: string,
  lineaId: string,
  filas: FilaLineaEntrada[],
): Promise<ResultadoLineas> {
  return guardarNivel(escenarioId, lineaId, filas);
}

async function guardarNivel(
  escenarioId: string,
  lineaId: string | null,
  filas: FilaLineaEntrada[],
): Promise<ResultadoLineas> {
  // HU-16: vale para líneas y subcategorías, antes de validar o escribir.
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

  // Solo hay dos niveles: el padre debe ser de este escenario y de primer nivel.
  const padre = lineaId
    ? await prisma.lineaProducto.findFirst({
        where: { id: lineaId, escenarioId, parentId: null },
        select: { nombre: true },
      })
    : null;
  if (lineaId && !padre) return { ok: false, error: "La línea no existe en este escenario." };

  const datos = validacion.datos.map((linea, indice) => ({ ...linea, id: filas[indice].id }));
  const que = padre ? "subcategorías" : "líneas";
  let registro;
  let ids: string[] = [];
  try {
    registro = await prisma.$transaction(async (tx) => {
      const antes = await tx.lineaProducto.findMany({
        where: { escenarioId, parentId: lineaId },
        orderBy: { orden: "asc" },
        // Se copian las subcategorías: al quitar una línea se eliminan con ella.
        select: { ...SELECCION, hijos: { orderBy: { orden: "asc" }, select: SELECCION } },
      });
      ids = await sincronizarLineas(tx, escenarioId, lineaId, datos);
      await registrarBitacora(tx, {
        accion: "GUARDAR_LINEAS",
        entidad: "ESCENARIO",
        entidadId: escenarioId,
        empresaId: escenario.empresaId,
        escenarioId,
        descripcion: `${padre ? `Subcategorías de «${padre.nombre}» en` : "Líneas de producto de"} «${escenario.nombre}»: ${antes.length} → ${datos.length} ${que}.`,
        datos: { ...(padre ? { linea: padre.nombre } : {}), antes, despues: datos.map((d, i) => ({ ...d, id: ids[i], orden: i + 1 })) },
      });
      return registrarCalculo(tx, escenarioId, "LINEAS");
    });
  } catch (error) {
    if (error instanceof LineaAjenaError) {
      return { ok: false, error: `Las ${que} cambiaron en otra ventana. Recargue la página e inténtelo de nuevo.` };
    }
    return { ok: false, error: `No se pudieron guardar las ${que}.` };
  }

  revalidatePath(`/escenarios/${escenarioId}`, "layout");
  revalidatePath(`/empresas/${escenario.empresaId}`);
  revalidatePath("/empresas");
  return {
    ok: true,
    ids,
    mensaje: `Se guardaron ${datos.length} ${que}. ${textoRegistro(registro)}`,
    avisos: padre && datos.length === 0 ? [] : validarParticipacion(datos),
  };
}
