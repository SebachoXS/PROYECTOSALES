import Decimal from "decimal.js";
import { formatearEntero } from "@/lib/formato";
import { repartirConRemanente } from "./distribucion";
import type {
  CeldaPeriodo,
  ControlCuadre,
  DetalleItem,
  DetalleLinea,
  LineaEntrada,
  MotivoBloqueo,
  PeriodoProyectado,
  Presupuesto,
} from "./tipos";

/** Lo mínimo de un período proyectado que necesita el presupuesto. */
export type FilaProyeccion = Pick<PeriodoProyectado, "x" | "unidades" | "valida">;

const cero = () => new Decimal(0);

const tieneSubcategorias = (linea: LineaEntrada) => (linea.subcategorias?.length ?? 0) > 0;

/** Porcentaje con coma decimal y sin ceros sobrantes: 95 → "95", 99.5 → "99,5". */
const textoPorcentaje = (valor: Decimal) => valor.toFixed().replace(".", ",");

/**
 * CP de HU-23: las subcategorías de cada línea que las tenga deben sumar
 * exactamente 100 %. Devuelve un motivo por línea incompleta (todas a la vez).
 */
export function validarSubcategorias(lineas: LineaEntrada[]): MotivoBloqueo[] {
  return lineas.filter(tieneSubcategorias).flatMap((linea) => {
    const suma = (linea.subcategorias ?? []).reduce((total, sub) => total.plus(sub.participacion), cero());
    if (suma.equals(100)) return [];
    return [
      {
        codigo: "SUBCATEGORIAS_INCOMPLETAS" as const,
        mensaje: `Las subcategorías de «${linea.nombre}» suman ${textoPorcentaje(suma)} % y deben sumar exactamente 100 %.`,
      },
    ];
  });
}

const nuevoItem = (item: { id: string; nombre: string; participacion: Decimal.Value; precio: Decimal.Value }): DetalleItem => ({
  id: item.id,
  nombre: item.nombre,
  participacion: new Decimal(item.participacion),
  precio: new Decimal(item.precio),
  periodos: [],
  totalUnidades: cero(),
  totalVentas: cero(),
});

/** Agrega una celda a un ítem y acumula sus totales. */
function registrar(item: DetalleItem, x: number, unidades: Decimal, ventas: Decimal) {
  item.periodos.push({ x, unidades, ventas });
  item.totalUnidades = item.totalUnidades.plus(unidades);
  item.totalVentas = item.totalVentas.plus(ventas);
}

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
 * - Subcategorías (C.1 pasos 7 y 8): las unidades de la línea se reparten con
 *   la misma regla; cada subcategoría se valora con su precio y las ventas de
 *   la línea son la suma de las suyas (el precio de la línea no se usa).
 *   Control "Subcategorías de <línea> = unidades de la línea". Un remanente
 *   negativo en la última subcategoría también bloquea.
 * Supone que las subcategorías suman 100 % (validarSubcategorias lo revisa).
 * Función pura.
 */
export function construirPresupuesto(
  filasProyeccion: FilaProyeccion[],
  lineas: LineaEntrada[],
): { presupuesto: Presupuesto; motivos: MotivoBloqueo[] } {
  const motivos: MotivoBloqueo[] = [];
  const detalle: DetalleLinea[] = lineas.map((linea) => ({
    ...nuevoItem(linea),
    subcategorias: (linea.subcategorias ?? []).map(nuevoItem),
  }));
  const totalesPorPeriodo: CeldaPeriodo[] = [];
  let totalProyectado = cero();

  for (const fila of filasProyeccion) {
    if (!fila.valida) {
      for (const linea of detalle) {
        for (const item of [linea, ...linea.subcategorias]) {
          item.periodos.push({ x: fila.x, unidades: null, ventas: null });
        }
      }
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
      let ventas = unidades.times(linea.precio);

      if (linea.subcategorias.length > 0) {
        const repartoSub = repartirConRemanente(
          unidades,
          linea.subcategorias.map((sub) => sub.participacion),
        );
        if (repartoSub.remanenteNegativo) {
          motivos.push({
            codigo: "REMANENTE_NEGATIVO",
            mensaje: `El reparto de las subcategorías de «${linea.nombre}» en el período X = ${fila.x} deja un remanente negativo en la última subcategoría. Corrige los porcentajes de las subcategorías.`,
          });
        }
        ventas = cero();
        linea.subcategorias.forEach((sub, j) => {
          const unidadesSub = repartoSub.partes[j];
          const ventasSub = unidadesSub.times(sub.precio);
          registrar(sub, fila.x, unidadesSub, ventasSub);
          ventas = ventas.plus(ventasSub);
        });
      }

      registrar(linea, fila.x, unidades, ventas);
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
    ...detalle
      .filter((linea) => linea.subcategorias.length > 0)
      .map((linea): ControlCuadre => {
        const sumaSub = linea.subcategorias.reduce((total, sub) => total.plus(sub.totalUnidades), cero());
        return {
          nombre: `Subcategorías de ${linea.nombre} = unidades de la línea`,
          cuadra: sumaSub.equals(linea.totalUnidades),
          esperado: linea.totalUnidades,
          obtenido: sumaSub,
        };
      }),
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
