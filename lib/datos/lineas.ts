import type { Prisma } from "@prisma/client";
import type { DatosLinea } from "@/lib/validaciones/lineas";

/** Fila validada; sin id es una fila nueva. */
export type FilaGuardar = DatosLinea & { id?: string };

/** Alguna fila tiene un id que no es de este nivel del escenario (o ya se eliminó). */
export class LineaAjenaError extends Error {}

/**
 * Deja las líneas de un nivel del escenario igual que `filas`, en ese orden:
 * actualiza las que tienen id, crea las nuevas y elimina las que faltan.
 * `parentId` = null es el primer nivel; si no, las subcategorías de esa línea.
 *
 * Conserva los id a propósito: borrar y volver a crear las líneas principales
 * eliminaría sus subcategorías en cascada.
 * Devuelve los id en el orden de `filas`. Debe llamarse en una transacción.
 */
export async function sincronizarLineas(
  tx: Prisma.TransactionClient,
  escenarioId: string,
  parentId: string | null,
  filas: FilaGuardar[],
): Promise<string[]> {
  // Dos guardados simultáneos del mismo escenario van uno después del otro.
  await tx.$queryRaw`SELECT id FROM "escenario" WHERE id = ${escenarioId} FOR UPDATE`;

  const actuales = await tx.lineaProducto.findMany({
    where: { escenarioId, parentId },
    select: { id: true },
  });
  const permitidos = new Set(actuales.map((l) => l.id));
  const conservar = filas.flatMap((f) => (f.id ? [f.id] : []));
  if (conservar.some((id) => !permitidos.has(id)) || new Set(conservar).size !== conservar.length) {
    throw new LineaAjenaError();
  }

  await tx.lineaProducto.deleteMany({ where: { escenarioId, parentId, id: { notIn: conservar } } });

  const ids: string[] = [];
  for (const [indice, { id, nombre, participacion, precio }] of filas.entries()) {
    const data = { nombre, participacion, precio, orden: indice + 1 };
    const guardada = id
      ? await tx.lineaProducto.update({ where: { id }, data, select: { id: true } })
      : await tx.lineaProducto.create({ data: { ...data, escenarioId, parentId }, select: { id: true } });
    ids.push(guardada.id);
  }
  return ids;
}
