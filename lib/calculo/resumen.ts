import type Decimal from "decimal.js";
import { calcularPresupuesto, type EntradaCalculo } from "./calcular";
import type { Presupuesto, Resumen } from "./tipos";

/**
 * Indicadores del presupuesto (C.1 paso 10). Función pura y sin redondeo:
 * el formato (2 decimales) se aplica al mostrar o al responder en la API.
 * - Precio promedio = ventas brutas ÷ unidades; `null` si las unidades son 0.
 * - Crecimiento = (último − primero) ÷ primero × 100 sobre las ventas brutas
 *   del primer y el último período válidos; `null` si hay menos de 2 válidos
 *   o si las ventas del primero son 0.
 * - Línea líder = la de mayores ventas brutas; en empate gana la de menor
 *   `orden` (la primera de la lista); `null` si las ventas totales son 0.
 * - Cuadra = todos los controles de cuadre cuadran.
 */
export function construirResumen(presupuesto: Presupuesto): Resumen {
  const { totalUnidades, totalVentas, lineas, totalesPorPeriodo, controles } = presupuesto;

  const precioPromedio = totalUnidades.isZero() ? null : totalVentas.dividedBy(totalUnidades);

  const validos = totalesPorPeriodo.filter((celda) => celda.ventas !== null);
  const primero = validos[0]?.ventas ?? null;
  const ultimo = validos[validos.length - 1]?.ventas ?? null;
  const crecimiento =
    validos.length < 2 || primero === null || ultimo === null || primero.isZero()
      ? null
      : ultimo.minus(primero).dividedBy(primero).times(100);

  let lider: (typeof lineas)[number] | null = null;
  for (const linea of lineas) {
    // Solo "mayor que": en empate se queda la primera (menor orden).
    if (lider === null || linea.totalVentas.greaterThan(lider.totalVentas)) lider = linea;
  }
  const lineaLider =
    lider === null || totalVentas.isZero()
      ? null
      : { id: lider.id, nombre: lider.nombre, ventas: lider.totalVentas };

  return {
    totalUnidades,
    totalVentas,
    precioPromedio,
    crecimiento,
    lineaLider,
    cuadra: controles.every((control) => control.cuadra),
  };
}

export type ResumenEscenario =
  | { listo: false; motivos: string[] }
  | {
      listo: true;
      motivos: [];
      ecuacion: string;
      b: Decimal;
      total: Decimal;
      /** Unidades proyectadas (redondeadas) de cada período. */
      proyectados: number[];
    };

/**
 * Resumen de un escenario para tarjetas y paneles: si se puede calcular
 * (CP-11 y CP-12) y, en ese caso, su ecuación y su proyección. Función pura.
 */
export function resumirEscenario(
  unidades: number[],
  participaciones: Decimal.Value[],
  horizonte: number,
): ResumenEscenario {
  return resumirEntrada({ unidades, horizonte, participaciones });
}

/** Igual que resumirEscenario, pero con las líneas completas: también revisa sus subcategorías. */
export function resumirEntrada(entrada: EntradaCalculo): ResumenEscenario {
  const resultado = calcularPresupuesto(entrada);
  if (!resultado.listo) return { listo: false, motivos: resultado.motivos.map((m) => m.mensaje) };

  const { b, proyeccion } = resultado;
  return {
    listo: true,
    motivos: [],
    ecuacion: resultado.ecuacion,
    b,
    total: proyeccion.total,
    proyectados: proyeccion.periodos.map((p) => p.unidades.toNumber()),
  };
}
