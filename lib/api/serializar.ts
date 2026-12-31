import { DECIMALES_COEFICIENTES } from "@/lib/calculo/minimosCuadrados";
import type Decimal from "decimal.js";
import type { ResultadoObtenerCalculo } from "@/lib/escenarios/calcular";
import { interpretacion } from "@/lib/calculo";
import { NOMBRE_PERIODO_SINGULAR } from "@/lib/calculo/etiquetas";

function textoDecimal(valor: Decimal, decimales = 2): string {
  return valor.toFixed(decimales);
}

function datosEscenario(calculo: ResultadoObtenerCalculo) {
  return {
    id: calculo.escenario.id,
    nombre: calculo.escenario.nombre,
    empresa: calculo.escenario.empresa.nombre,
    unidadMedida: calculo.escenario.empresa.unidadMedida,
    moneda: calculo.escenario.empresa.moneda,
    tipoPeriodo: calculo.escenario.tipoPeriodo,
    horizonte: calculo.escenario.horizonte,
  };
}

export function serializarProyeccion(calculo: ResultadoObtenerCalculo) {
  const { resultado } = calculo;

  if (!resultado.listo) {
    return null;
  }

  return {
    escenario: datosEscenario(calculo),
    coeficientes: {
      a: textoDecimal(resultado.a, DECIMALES_COEFICIENTES),
      b: textoDecimal(resultado.b, DECIMALES_COEFICIENTES),
    },
    ecuacion: resultado.ecuacion,
    interpretacion: interpretacion(
      resultado.a,
      resultado.b,
      calculo.escenario.empresa.unidadMedida,
      // Igual que la web: "mes", "trimestre"…, no el valor interno (MENSUAL).
      NOMBRE_PERIODO_SINGULAR[calculo.escenario.tipoPeriodo] ?? "período",
    ),
    r2: null,
    periodos: resultado.proyeccion.periodos.map((periodo) => ({
      x: periodo.x,
      unidades: periodo.unidades.toNumber(),
      valida: periodo.valida,
    })),
    totalUnidades: resultado.proyeccion.total.toNumber(),
    advertencias: resultado.proyeccion.advertencias,
  };
}

export function serializarPresupuesto(calculo: ResultadoObtenerCalculo) {
  const { resultado } = calculo;

  if (!resultado.listo || !resultado.presupuesto) {
    return null;
  }

  const presupuesto = resultado.presupuesto;

  return {
    escenario: datosEscenario(calculo),
    lineas: presupuesto.lineas.map((linea) => ({
      id: linea.id,
      nombre: linea.nombre,
      participacion: textoDecimal(linea.participacion),
      precio: textoDecimal(linea.precio),
      periodos: linea.periodos.map((periodo) => ({
        x: periodo.x,
        unidades: periodo.unidades?.toNumber() ?? null,
        ventas: periodo.ventas ? textoDecimal(periodo.ventas) : null,
      })),
      totalUnidades: linea.totalUnidades.toNumber(),
      totalVentas: textoDecimal(linea.totalVentas),
      subcategorias: linea.subcategorias.map((subcategoria) => ({
        id: subcategoria.id,
        nombre: subcategoria.nombre,
        participacion: textoDecimal(subcategoria.participacion),
        precio: textoDecimal(subcategoria.precio),
        periodos: subcategoria.periodos.map((periodo) => ({
          x: periodo.x,
          unidades: periodo.unidades?.toNumber() ?? null,
          ventas: periodo.ventas ? textoDecimal(periodo.ventas) : null,
        })),
        totalUnidades: subcategoria.totalUnidades.toNumber(),
        totalVentas: textoDecimal(subcategoria.totalVentas),
      })),
    })),
    totalesPorPeriodo: presupuesto.totalesPorPeriodo.map((periodo) => ({
      x: periodo.x,
      unidades: periodo.unidades?.toNumber() ?? null,
      ventas: periodo.ventas ? textoDecimal(periodo.ventas) : null,
    })),
    totalUnidades: presupuesto.totalUnidades.toNumber(),
    totalVentas: textoDecimal(presupuesto.totalVentas),
    controles: presupuesto.controles.map((control) => ({
      nombre: control.nombre,
      cuadra: control.cuadra,
    })),
  };
}

export function serializarResumen(calculo: ResultadoObtenerCalculo) {
  const { resultado } = calculo;

  if (!resultado.listo || !resultado.resumen) {
    return null;
  }

  const resumen = resultado.resumen;

  return {
    escenario: datosEscenario(calculo),
    ecuacion: resultado.ecuacion,
    totalUnidades: resumen.totalUnidades.toNumber(),
    totalVentas: textoDecimal(resumen.totalVentas),
    precioPromedio:
      resumen.precioPromedio === null
        ? null
        : textoDecimal(resumen.precioPromedio),
    crecimiento:
      resumen.crecimiento === null
        ? null
        : textoDecimal(resumen.crecimiento),
    lineaLider: resumen.lineaLider
      ? {
          id: resumen.lineaLider.id,
          nombre: resumen.lineaLider.nombre,
          ventas: textoDecimal(resumen.lineaLider.ventas),
        }
      : null,
    cuadra: resumen.cuadra,
  };
}
