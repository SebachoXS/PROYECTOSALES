import { describe, expect, it } from "vitest";
import { calcularPresupuesto } from "@/lib/calculo";
import type { ResultadoObtenerCalculo } from "@/lib/escenarios/calcular";
import {
  serializarPresupuesto,
  serializarProyeccion,
  serializarResumen,
} from "@/lib/api/serializar";
import { CASO_1, CASO_2 } from "./casos";

function crearCalculo(
  caso: typeof CASO_1 | typeof CASO_2,
): ResultadoObtenerCalculo {
  const resultado = calcularPresupuesto(caso);

  return {
    escenario: {
      id: "escenario-1",
      nombre: "Escenario de prueba",
      empresaId: "empresa-1",
      empresa: {
        id: "empresa-1",
        nombre: "Calzados",
        unidadMedida: "pares",
        moneda: "USD",
      },
      tipoPeriodo: "ANUAL",
      horizonte: caso.horizonte,
      ventas: caso === CASO_1
        ? [
            { x: 1, etiqueta: "Febrero", unidades: 850 },
            { x: 2, etiqueta: "Marzo", unidades: 920 },
            { x: 3, etiqueta: "Abril", unidades: 980 },
            { x: 4, etiqueta: "Mayo", unidades: 1080 },
            { x: 5, etiqueta: "Junio", unidades: 1170 },
          ]
        : [
            { x: 1, etiqueta: null, unidades: 210 },
            { x: 2, etiqueta: null, unidades: 230 },
            { x: 3, etiqueta: null, unidades: 228 },
            { x: 4, etiqueta: null, unidades: 255 },
            { x: 5, etiqueta: null, unidades: 270 },
            { x: 6, etiqueta: null, unidades: 281 },
          ],
    },
    resultado,
  } as ResultadoObtenerCalculo;
}

describe("serializar", () => {
  it("serializa el caso 1 con importes de dos decimales", () => {
    const datos = serializarPresupuesto(crearCalculo(CASO_1));

    expect(datos?.totalUnidades).toBe(3960);
    expect(datos?.totalVentas).toBe("152262.00");
    expect(datos?.lineas[0].participacion).toBe("45.00");
    expect(datos?.lineas[0].periodos[0].ventas).toBe("21204.00");
  });

  it("serializa el caso 2 y sus indicadores", () => {
    const presupuesto = serializarPresupuesto(crearCalculo(CASO_2));
    const resumen = serializarResumen(crearCalculo(CASO_2));

    expect(presupuesto?.totalVentas).toBe("15210.50");
    expect(resumen?.precioPromedio).toBe("11.98");
    expect(resumen?.crecimiento).toBe("14.87");
  });

  it("la interpretación nombra el período en español, no el valor interno", () => {
    const proyeccion = serializarProyeccion(crearCalculo(CASO_1));

    expect(proyeccion?.interpretacion).toBe("Cada año se venden en promedio 80 pares más");
  });

  it("informa el tipo de coeficientes en los tres endpoints (HU-11)", () => {
    const calculado = crearCalculo(CASO_1);
    const manual: ResultadoObtenerCalculo = {
      ...calculado,
      resultado: calcularPresupuesto({ ...CASO_1, coeficientesManuales: { a: "766", b: "80" } }),
    };

    for (const serializar of [serializarProyeccion, serializarPresupuesto, serializarResumen]) {
      expect(serializar(calculado)?.tipoCoeficientes).toBe("CALCULADOS");
      expect(serializar(manual)?.tipoCoeficientes).toBe("MANUALES");
    }
    expect(serializarProyeccion(manual)).toMatchObject({
      coeficientes: { a: "766.00", b: "80.00" },
      r2: null,
      confiabilidad: null,
      totalUnidades: 3978,
    });
    expect(serializarResumen(manual)?.totalVentas).toBe("152958.00");
  });

  it("serializa R², confiabilidad, históricos y etiquetas del caso 1", () => {
    const proyeccion = serializarProyeccion(crearCalculo(CASO_1));
    const presupuesto = serializarPresupuesto(crearCalculo(CASO_1));
    const resumen = serializarResumen(crearCalculo(CASO_1));

    expect(proyeccion?.r2).toBe("0.9907");
    expect(proyeccion?.confiabilidad).toBe("ALTA");
    expect(proyeccion?.historicos).toHaveLength(5);
    expect(proyeccion?.historicos[4]).toEqual({
      x: 5,
      etiqueta: "Junio",
      unidades: 1170,
    });
    expect(proyeccion?.periodos.map((periodo) => periodo.etiqueta)).toEqual([
      "Julio",
      "Agosto",
      "Septiembre",
    ]);
    expect(presupuesto?.totalesPorPeriodo.map((periodo) => periodo.etiqueta)).toEqual([
      "Julio",
      "Agosto",
      "Septiembre",
    ]);
    expect(resumen?.r2).toBe("0.9907");
    expect(resumen?.confiabilidad).toBe("ALTA");
  });
});
