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
});
