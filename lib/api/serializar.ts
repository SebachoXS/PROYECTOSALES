import { DECIMALES_COEFICIENTES } from "@/lib/calculo/minimosCuadrados";
import type Decimal from "decimal.js";
import type { ResultadoObtenerCalculo } from "@/lib/escenarios/calcular";
import { advertenciaAjuste, interpretacion } from "@/lib/calculo";
import {
  etiquetasProyectadas,
  NOMBRE_PERIODO_SINGULAR,
} from "@/lib/calculo/etiquetas";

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

  const etiquetasHistoricas = calculo.escenario.ventas.map(
    (venta) => venta.etiqueta,
  );
  const etiquetas = etiquetasProyectadas(
    etiquetasHistoricas,
    resultado.proyeccion.periodos.length,
  );
  const advertencias = [...resultado.proyeccion.advertencias];
  const advertencia = advertenciaAjuste(resultado.ajuste);
  if (advertencia) advertencias.push(advertencia);

  return {
    escenario: datosEscenario(calculo),
    tipoCoeficientes: resultado.tipoCoeficientes,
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
    r2: resultado.ajuste?.r2.toFixed(4) ?? null,
    confiabilidad: resultado.ajuste?.confiabilidad ?? null,
    historicos: calculo.escenario.ventas.map((venta) => ({
      x: venta.x,
      etiqueta: venta.etiqueta ?? `Período ${venta.x}`,
      unidades: venta.unidades,
    })),
    periodos: resultado.proyeccion.periodos.map((periodo, indice) => ({
      x: periodo.x,
      etiqueta: etiquetas[indice],
      unidades: periodo.unidades.toNumber(),
      valida: periodo.valida,
    })),
    totalUnidades: resultado.proyeccion.total.toNumber(),
    advertencias,
  };
}

export function serializarPresupuesto(calculo: ResultadoObtenerCalculo) {
  const { resultado } = calculo;

  if (!resultado.listo || !resultado.presupuesto) {
    return null;
  }

  const presupuesto = resultado.presupuesto;
  const etiquetas = etiquetasProyectadas(
    calculo.escenario.ventas.map((venta) => venta.etiqueta),
    presupuesto.totalesPorPeriodo.length,
  );

  return {
    escenario: datosEscenario(calculo),
    tipoCoeficientes: resultado.tipoCoeficientes,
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
    totalesPorPeriodo: presupuesto.totalesPorPeriodo.map((periodo, indice) => ({
      x: periodo.x,
      etiqueta: etiquetas[indice],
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
    tipoCoeficientes: resultado.tipoCoeficientes,
    ecuacion: resultado.ecuacion,
    r2: resultado.ajuste?.r2.toFixed(4) ?? null,
    confiabilidad: resultado.ajuste?.confiabilidad ?? null,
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
