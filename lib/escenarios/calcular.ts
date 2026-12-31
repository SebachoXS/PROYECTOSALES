import type { LineaProducto } from "@prisma/client";
import {
  aDecimal,
  calcularPresupuesto,
  type ResultadoCalculo,
} from "@/lib/calculo";
import { prisma } from "@/lib/prisma";

function cargarEscenario(escenarioId: string) {
  return prisma.escenario.findUnique({
    where: { id: escenarioId },
    include: {
      empresa: true,
      ventas: { orderBy: { x: "asc" } },
      lineas: {
        where: { parentId: null },
        orderBy: { orden: "asc" },
        include: { hijos: { orderBy: { orden: "asc" } } },
      },
      _count: { select: { calculos: true } },
    },
  });
}

export type EscenarioConDatos = NonNullable<
  Awaited<ReturnType<typeof cargarEscenario>>
>;

export type ResultadoObtenerCalculo = {
  escenario: EscenarioConDatos;
  resultado: ResultadoCalculo;
};

function aEntrada(linea: Pick<LineaProducto, "id" | "nombre" | "participacion" | "precio">) {
  return {
    id: linea.id,
    nombre: linea.nombre,
    participacion: aDecimal(linea.participacion),
    precio: aDecimal(linea.precio),
  };
}

/**
 * Carga un escenario con su empresa, ventas históricas y líneas de primer
 * nivel con sus subcategorías (ordenadas por `orden`) y ejecuta `calcularPresupuesto`.
 * Fuente única para pantallas y API; sin código de sesión.
 */
export async function obtenerCalculo(
  escenarioId: string,
): Promise<ResultadoObtenerCalculo | null> {
  const escenario = await cargarEscenario(escenarioId);
  if (!escenario) return null;

  const resultado = calcularPresupuesto({
    unidades: escenario.ventas.map((v) => v.unidades),
    horizonte: escenario.horizonte,
    lineas: escenario.lineas.map((l) => ({ ...aEntrada(l), subcategorias: l.hijos.map(aEntrada) })),
  });

  return { escenario, resultado };
}
