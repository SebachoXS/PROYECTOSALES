import Decimal from "decimal.js";
import { METODO_ACTUAL } from "@/lib/calculo/registro";
import type { Proyeccion } from "@/lib/calculo/tipos";
import { prisma } from "@/lib/prisma";
import { registrarCalculo } from "./calculos";

const INCLUIR_DETALLE = {
  historicos: { orderBy: { x: "asc" } },
  lineas: { orderBy: { orden: "asc" } },
  periodos: { orderBy: { x: "asc" } },
} as const;

/** Un cálculo guardado con todas sus filas. */
export function cargarCalculo(escenarioId: string, calculoId: string) {
  return prisma.calculo.findFirst({ where: { id: calculoId, escenarioId }, include: INCLUIR_DETALLE });
}

export type CalculoGuardado = NonNullable<Awaited<ReturnType<typeof cargarCalculo>>>;

/**
 * Cálculo vigente del escenario. Lo guarda ahora si los datos permiten
 * calcular pero todavía no hay cálculo guardado, o si el vigente se hizo con
 * un método anterior (queda en el historial). Devuelve los motivos si no se
 * puede calcular.
 */
export async function calculoVigente(
  escenarioId: string,
): Promise<{ calculo: CalculoGuardado } | { motivos: string[] }> {
  const vigente = await prisma.calculo.findFirst({
    where: { escenarioId, vigente: true },
    include: INCLUIR_DETALLE,
  });
  // Al día: método actual y con la comprobación por pares e impares guardada.
  if (vigente?.metodo === METODO_ACTUAL && vigente.ecuacionParesImpares !== null) {
    return { calculo: vigente };
  }

  const origen = vigente ? "METODO" : "CONSULTA";
  const registro = await prisma.$transaction((tx) => registrarCalculo(tx, escenarioId, origen));
  if (registro.estado === "bloqueado") return { motivos: registro.motivos };
  const calculo = await cargarCalculo(escenarioId, registro.calculoId);
  return calculo ? { calculo } : { motivos: ["No se encontró el cálculo guardado."] };
}

/** Convierte la proyección guardada al tipo que usan las tablas y el gráfico. */
export function proyeccionGuardada(calculo: CalculoGuardado): Proyeccion {
  return {
    periodos: calculo.periodos.map((p) => ({
      x: p.x,
      xCentrada: p.xCentrada,
      etiqueta: p.etiqueta ?? undefined,
      valorExacto: new Decimal(p.valorExacto.toString()),
      unidades: new Decimal(p.unidades.toString()),
      valida: p.valida,
    })),
    total: new Decimal(calculo.total.toString()),
    advertencias: calculo.advertencias,
  };
}
