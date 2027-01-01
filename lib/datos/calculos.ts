import type { Prisma } from "@prisma/client";
import { coeficientesEntrada } from "@/lib/calculo/coeficientes";
import { prepararCalculo } from "@/lib/calculo/registro";
import { formatearEntero } from "@/lib/formato";
import { registrarBitacora } from "./bitacora";

export const ORIGENES_CALCULO = [
  "INICIAL",
  "HISTORICOS",
  "LINEAS",
  "ESCENARIO",
  "EMPRESA",
  "DUPLICADO",
  "CONSULTA",
  "METODO",
] as const;
export type OrigenCalculo = (typeof ORIGENES_CALCULO)[number];

export const NOMBRES_ORIGEN: Record<OrigenCalculo, string> = {
  INICIAL: "Datos iniciales",
  HISTORICOS: "Cambio en ventas históricas",
  LINEAS: "Cambio en líneas de producto",
  ESCENARIO: "Cambio en el escenario",
  EMPRESA: "Cambio en la empresa",
  DUPLICADO: "Escenario duplicado",
  CONSULTA: "Primera consulta de resultados",
  METODO: "Cambio en el método de cálculo",
};

export type ResultadoRegistro =
  | { estado: "creado"; calculoId: string; numero: number }
  | { estado: "sin-cambios"; calculoId: string; numero: number }
  | { estado: "bloqueado"; motivos: string[] };

/**
 * Recalcula el escenario con sus datos actuales y guarda el resultado.
 * - Si no se puede calcular (CP-11/CP-12), ningún cálculo queda vigente.
 * - Si los datos no cambiaron desde el cálculo vigente (misma huella), no
 *   guarda nada nuevo.
 * - Si cambiaron, guarda un cálculo nuevo (número correlativo), lo marca como
 *   vigente, deja los anteriores como historial y lo anota en la bitácora.
 * Debe llamarse dentro de una transacción: bloquea la fila del escenario para
 * que dos guardados simultáneos no creen dos cálculos vigentes.
 */
export async function registrarCalculo(
  tx: Prisma.TransactionClient,
  escenarioId: string,
  origen: OrigenCalculo,
): Promise<ResultadoRegistro> {
  await tx.$queryRaw`SELECT id FROM "escenario" WHERE id = ${escenarioId} FOR UPDATE`;

  const escenario = await tx.escenario.findUniqueOrThrow({
    where: { id: escenarioId },
    include: {
      empresa: true,
      ventas: { orderBy: { x: "asc" } },
      lineas: {
        where: { parentId: null },
        orderBy: { orden: "asc" },
        include: { hijos: { orderBy: { orden: "asc" } } },
      },
    },
  });

  const preparado = prepararCalculo({
    tipoPeriodo: escenario.tipoPeriodo,
    horizonte: escenario.horizonte,
    unidadMedida: escenario.empresa.unidadMedida,
    moneda: escenario.empresa.moneda,
    coeficientesManuales: coeficientesEntrada(escenario),
    historicos: escenario.ventas.map((v) => ({ x: v.x, etiqueta: v.etiqueta, unidades: v.unidades })),
    lineas: escenario.lineas.map((l) => ({
      orden: l.orden,
      nombre: l.nombre,
      participacion: l.participacion.toString(),
      precio: l.precio.toString(),
      subcategorias: l.hijos.map((h) => ({
        nombre: h.nombre,
        participacion: h.participacion.toString(),
        precio: h.precio.toString(),
      })),
    })),
  });

  if (!preparado.listo) {
    await tx.calculo.updateMany({ where: { escenarioId, vigente: true }, data: { vigente: false } });
    return { estado: "bloqueado", motivos: preparado.motivos };
  }

  const c = preparado.calculo;
  const vigente = await tx.calculo.findFirst({ where: { escenarioId, vigente: true } });
  if (vigente?.huella === c.huella) {
    return { estado: "sin-cambios", calculoId: vigente.id, numero: vigente.numero };
  }

  // ¿Los datos volvieron a ser los de un cálculo anterior? Se reactiva ese
  // en vez de guardar uno idéntico.
  const igual = await tx.calculo.findFirst({
    where: { escenarioId, huella: c.huella },
    orderBy: { numero: "desc" },
  });
  await tx.calculo.updateMany({ where: { escenarioId, vigente: true }, data: { vigente: false } });
  if (igual) {
    await tx.calculo.update({ where: { id: igual.id }, data: { vigente: true } });
    return { estado: "sin-cambios", calculoId: igual.id, numero: igual.numero };
  }

  const ultimo = await tx.calculo.aggregate({ where: { escenarioId }, _max: { numero: true } });
  const numero = (ultimo._max.numero ?? 0) + 1;

  const creado = await tx.calculo.create({
    data: {
      escenarioId,
      numero,
      vigente: true,
      origen,
      huella: c.huella,
      metodo: c.metodo,
      paso: c.paso,
      tipoPeriodo: c.tipoPeriodo,
      horizonte: c.horizonte,
      unidadMedida: c.unidadMedida,
      moneda: c.moneda,
      n: c.n,
      sumX: c.sumX.toString(),
      sumY: c.sumY.toString(),
      sumX2: c.sumX2.toString(),
      sumXY: c.sumXY.toString(),
      a: c.a.toString(),
      b: c.b.toString(),
      tipoCoeficientes: c.tipoCoeficientes,
      ecuacion: c.ecuacion,
      interpretacion: c.interpretacion,
      total: c.total.toString(),
      periodosValidos: c.periodosValidos,
      advertencias: c.advertencias,
      pasoParesImpares: c.paresImpares.paso,
      sumX2ParesImpares: c.paresImpares.sumX2.toString(),
      sumXYParesImpares: c.paresImpares.sumXY.toString(),
      aParesImpares: c.paresImpares.a.toString(),
      bParesImpares: c.paresImpares.b.toString(),
      ecuacionParesImpares: c.paresImpares.ecuacion,
      historicos: {
        create: c.historicos.map((h) => ({
          x: h.x,
          xCentrada: h.xCentrada,
          etiqueta: h.etiqueta,
          unidades: h.unidades,
          x2: h.x2.toString(),
          xy: h.xy.toString(),
        })),
      },
      lineas: {
        create: c.lineas.map((l) => ({
          orden: l.orden,
          nombre: l.nombre,
          participacion: l.participacion.toString(),
          precio: l.precio.toString(),
        })),
      },
      periodos: {
        create: c.periodos.map((p) => ({
          x: p.x,
          xCentrada: p.xCentrada,
          etiqueta: p.etiqueta,
          valorExacto: p.valorExacto.toString(),
          unidades: p.unidades.toString(),
          valida: p.valida,
        })),
      },
    },
  });

  await registrarBitacora(tx, {
    accion: "CALCULAR",
    entidad: "CALCULO",
    entidadId: creado.id,
    empresaId: escenario.empresaId,
    escenarioId,
    descripcion: `Cálculo #${numero} de «${escenario.nombre}»: ${c.ecuacion}; total proyectado ${formatearEntero(
      c.total,
    )} ${c.unidadMedida}.`,
    datos: { origen, numero, ecuacion: c.ecuacion, a: c.a, b: c.b, tipoCoeficientes: c.tipoCoeficientes, total: c.total, n: c.n },
  });

  return { estado: "creado", calculoId: creado.id, numero };
}

/** Texto corto para avisar al usuario qué pasó con el cálculo al guardar. */
export function textoRegistro(resultado: ResultadoRegistro): string {
  switch (resultado.estado) {
    case "creado":
      return `Se guardó el cálculo #${resultado.numero}.`;
    case "sin-cambios":
      return `El cálculo vigente es el #${resultado.numero}.`;
    case "bloqueado":
      return "Todavía no se puede calcular.";
  }
}
