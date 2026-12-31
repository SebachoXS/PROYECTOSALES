import Decimal from "decimal.js";
import { formatearEntero } from "@/lib/formato";
import { repartirConRemanente } from "./distribucion";
import type {
  CeldaPeriodo,
  ControlCuadre,
  DetalleLinea,
  LineaEntrada,
  MotivoBloqueo,
  PeriodoProyectado,
  Presupuesto,
} from "./tipos";

/** Lo mínimo de un período proyectado que necesita el presupuesto. */
export type FilaProyeccion = Pick<PeriodoProyectado, "x" | "unidades" | "valida">;

const cero = () => new Decimal(0);

/**
 * Distribuye las unidades de cada período válido entre las líneas
 * (repartirConRemanente, en el orden recibido), las valora (ventas brutas =
 * unidades × precio) y arma los totales y los controles de cuadre:
 * - "Suma de líneas = total proyectado" (unidades).
 * - "Ventas por líneas = ventas por períodos": cada lado se suma por separado
 *   (por línea y por período) para que la comprobación sea real.
 * - Un período no válido no se distribuye: sus celdas quedan en null.
 * - Si en algún período el remanente de la última línea es negativo,
 *   devuelve un motivo REMANENTE_NEGATIVO por período.
 * Función pura.
 */
export function construirPresupuesto(
  filasProyeccion: FilaProyeccion[],
  lineas: LineaEntrada[],
): { presupuesto: Presupuesto; motivos: MotivoBloqueo[] } {
  const motivos: MotivoBloqueo[] = [];
  const detalle: DetalleLinea[] = lineas.map((linea) => ({
    id: linea.id,
    nombre: linea.nombre,
    participacion: new Decimal(linea.participacion),
    precio: new Decimal(linea.precio),
    periodos: [],
    totalUnidades: cero(),
    totalVentas: cero(),
    subcategorias: [],
  }));
  const totalesPorPeriodo: CeldaPeriodo[] = [];
  let totalProyectado = cero();

  for (const fila of filasProyeccion) {
    if (!fila.valida) {
      detalle.forEach((linea) => linea.periodos.push({ x: fila.x, unidades: null, ventas: null }));
      totalesPorPeriodo.push({ x: fila.x, unidades: null, ventas: null });
      continue;
    }

    totalProyectado = totalProyectado.plus(fila.unidades);
    const reparto = repartirConRemanente(
      fila.unidades,
      lineas.map((linea) => linea.participacion),
    );
    if (reparto.remanenteNegativo) {
      motivos.push({
        codigo: "REMANENTE_NEGATIVO",
        mensaje: `El reparto del período X = ${fila.x} deja un remanente negativo en la última línea. Corrige los porcentajes de participación.`,
      });
    }

    let unidadesPeriodo = cero();
    let ventasPeriodo = cero();
    detalle.forEach((linea, i) => {
      const unidades = reparto.partes[i];
      // Unidades enteras × precio con 2 decimales: el producto es exacto, no se redondea.
      const ventas = unidades.times(linea.precio);
      linea.periodos.push({ x: fila.x, unidades, ventas });
      linea.totalUnidades = linea.totalUnidades.plus(unidades);
      linea.totalVentas = linea.totalVentas.plus(ventas);
      unidadesPeriodo = unidadesPeriodo.plus(unidades);
      ventasPeriodo = ventasPeriodo.plus(ventas);
    });
    totalesPorPeriodo.push({ x: fila.x, unidades: unidadesPeriodo, ventas: ventasPeriodo });
  }

  const sumaLineas = detalle.reduce((total, linea) => total.plus(linea.totalUnidades), cero());
  const ventasPorLineas = detalle.reduce((total, linea) => total.plus(linea.totalVentas), cero());
  const ventasPorPeriodos = totalesPorPeriodo.reduce((total, celda) => total.plus(celda.ventas ?? 0), cero());
  const controles: ControlCuadre[] = [
    {
      nombre: "Suma de líneas = total proyectado",
      cuadra: sumaLineas.equals(totalProyectado),
      esperado: totalProyectado,
      obtenido: sumaLineas,
    },
    {
      nombre: "Ventas por líneas = ventas por períodos",
      cuadra: ventasPorLineas.equals(ventasPorPeriodos),
      esperado: ventasPorPeriodos,
      obtenido: ventasPorLineas,
    },
  ];

  return {
    presupuesto: {
      lineas: detalle,
      totalesPorPeriodo,
      totalUnidades: sumaLineas,
      totalVentas: ventasPorPeriodos,
      controles,
    },
    motivos,
  };
}

/** Texto corto de un control, p. ej. para registros: "Cuadra (3 960 = 3 960)". */
export function textoControl(control: ControlCuadre): string {
  return `${control.cuadra ? "Cuadra" : "No cuadra"} (${formatearEntero(control.obtenido)} = ${formatearEntero(control.esperado)})`;
}
