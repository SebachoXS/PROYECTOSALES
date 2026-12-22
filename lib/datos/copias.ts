import type { Prisma } from "@prisma/client";

/** Todo lo que cuelga de un escenario, para guardar una copia antes de eliminarlo. */
const INCLUIR_ESCENARIO = {
  ventas: { orderBy: { x: "asc" } },
  lineas: { orderBy: { orden: "asc" } },
  calculos: {
    orderBy: { numero: "asc" },
    include: {
      historicos: { orderBy: { x: "asc" } },
      lineas: { orderBy: { orden: "asc" } },
      periodos: { orderBy: { x: "asc" } },
    },
  },
} satisfies Prisma.EscenarioInclude;

/** Copia completa de un escenario (datos, líneas y todos sus cálculos). */
export function copiaEscenario(tx: Prisma.TransactionClient, id: string) {
  return tx.escenario.findUnique({ where: { id }, include: INCLUIR_ESCENARIO });
}

/** Copia completa de una empresa con todos sus escenarios. */
export function copiaEmpresa(tx: Prisma.TransactionClient, id: string) {
  return tx.empresa.findUnique({
    where: { id },
    include: { escenarios: { orderBy: { createdAt: "asc" }, include: INCLUIR_ESCENARIO } },
  });
}
