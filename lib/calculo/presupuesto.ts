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
 * (repartirConRemanente, en el orden recibido) y arma los totales y el
 * control "Suma de líneas = total proyectado".
 * - Un período no válido no se distribuye: sus celdas quedan en null.
 * - Si en algún período el remanente de la última línea es negativo,
 *   devuelve un motivo REMANENTE_NEGATIVO por período.
 * - Las ventas brutas quedan en 0 hasta TI-13.1.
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

    let sumaPeriodo = cero();
    detalle.forEach((linea, i) => {
      const unidades = reparto.partes[i];
      linea.periodos.push({ x: fila.x, unidades, ventas: cero() });
      linea.totalUnidades = linea.totalUnidades.plus(unidades);
      sumaPeriodo = sumaPeriodo.plus(unidades);
    });
    totalesPorPeriodo.push({ x: fila.x, unidades: sumaPeriodo, ventas: cero() });
  }

  const sumaLineas = detalle.reduce((total, linea) => total.plus(linea.totalUnidades), cero());
  const controles: ControlCuadre[] = [
    {
      nombre: "Suma de líneas = total proyectado",
      cuadra: sumaLineas.equals(totalProyectado),
      esperado: totalProyectado,
      obtenido: sumaLineas,
    },
  ];

  return {
    presupuesto: {
      lineas: detalle,
      totalesPorPeriodo,
      totalUnidades: sumaLineas,
      totalVentas: cero(),
      controles,
    },
    motivos,
  };
}

/** Texto corto de un control, p. ej. para registros: "Cuadra (3 960 = 3 960)". */
export function textoControl(control: ControlCuadre): string {
  return `${control.cuadra ? "Cuadra" : "No cuadra"} (${formatearEntero(control.obtenido)} = ${formatearEntero(control.esperado)})`;
}
