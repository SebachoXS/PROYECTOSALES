import { describe, expect, it } from "vitest";
import { calcularPresupuesto, coeficientesEntrada, type EntradaCalculo } from "@/lib/calculo";
import { huellaEntrada, prepararCalculo, type EntradaCalculo as EntradaRegistro } from "@/lib/calculo/registro";
import { resumirEntrada } from "@/lib/calculo/resumen";
import { CASO_1 } from "../casos";

const CP_10 = { ...CASO_1, coeficientesManuales: { a: "766", b: "80" } };

function calcular(entrada: EntradaCalculo) {
  const r = calcularPresupuesto(entrada);
  if (!r.listo || !r.presupuesto || !r.resumen) throw new Error("debía estar listo");
  return { ...r, presupuesto: r.presupuesto, resumen: r.resumen };
}

describe("CP-10: caso 1 con a = 766 y b = 80", () => {
  const r = calcular(CP_10);

  it("proyecta con los coeficientes ingresados", () => {
    expect(r.tipoCoeficientes).toBe("MANUALES");
    expect(r.ecuacion).toBe("Y = 766 + 80X");
    expect(r.proyeccion.periodos.map((p) => p.unidades.toNumber())).toEqual([1246, 1326, 1406]);
    expect(r.proyeccion.total.toNumber()).toBe(3978);
  });

  it("distribuye las unidades por línea", () => {
    expect(r.presupuesto.lineas.map((l) => l.periodos.map((p) => p.unidades?.toNumber()))).toEqual([
      [561, 597, 633],
      [436, 464, 492],
      [249, 265, 281],
    ]);
    expect(r.presupuesto.lineas.map((l) => l.totalUnidades.toNumber())).toEqual([1791, 1392, 795]);
  });

  it("valora las ventas y cuadra", () => {
    expect(r.presupuesto.totalesPorPeriodo.map((p) => p.ventas?.toFixed(2))).toEqual([
      "47910.00",
      "50986.00",
      "54062.00",
    ]);
    expect(r.resumen.totalVentas.toFixed(2)).toBe("152958.00");
    expect(r.resumen.precioPromedio?.toFixed(2)).toBe("38.45");
    expect(r.resumen.crecimiento?.toFixed(2)).toBe("12.84");
    expect(r.resumen.lineaLider?.nombre).toBe("Damas");
    expect(r.resumen.cuadra).toBe(true);
  });

  it("no informa R² y conserva las sumatorias de los históricos", () => {
    expect(r.ajuste).toBeNull();
    expect(r.sumatorias.sumXY.toNumber()).toBe(15800);
  });

  it("las tarjetas de Empresas usan la misma proyección", () => {
    const resumen = resumirEntrada(CP_10);
    expect(resumen.listo && resumen.total.toNumber()).toBe(3978);
  });
});

describe("coeficientes manuales", () => {
  it("sin ellos usa los calculados", () => {
    const r = calcular(CASO_1);
    expect(r.tipoCoeficientes).toBe("CALCULADOS");
    expect(r.a.toNumber()).toBe(760);
    expect(r.ajuste?.r2.toFixed(4)).toBe("0.9907");
    expect(r.resumen.totalVentas.toFixed(2)).toBe("152262.00");
  });

  it("acepta una pendiente negativa y marca los períodos no válidos", () => {
    const r = calcular({ ...CASO_1, coeficientesManuales: { a: "700", b: "-100.5" } });
    expect(r.ecuacion).toBe("Y = 700 − 100,5X");
    // 97; −3,5 → −4; −104
    expect(r.proyeccion.periodos.map((p) => [p.unidades.toNumber(), p.valida])).toEqual([
      [97, true],
      [-4, false],
      [-104, false],
    ]);
    expect(r.proyeccion.total.toNumber()).toBe(97);
  });

  it("mantiene el mínimo de 5 períodos", () => {
    expect(calcularPresupuesto({ ...CP_10, unidades: [850, 920, 980, 1080] }).listo).toBe(false);
  });

  it("coeficientesEntrada solo los toma si el tipo es MANUALES", () => {
    expect(coeficientesEntrada({ tipoCoeficientes: "CALCULADOS", aManual: "1", bManual: "2" })).toBeUndefined();
    expect(coeficientesEntrada({ tipoCoeficientes: "MANUALES", aManual: "0", bManual: "2" })?.a.toNumber()).toBe(0);
    expect(() => coeficientesEntrada({ tipoCoeficientes: "MANUALES", aManual: null, bManual: "2" })).toThrow();
  });
});

describe("huella y cálculo guardado", () => {
  const entrada: EntradaRegistro = {
    tipoPeriodo: "MENSUAL",
    horizonte: 3,
    unidadMedida: "pares",
    moneda: "USD",
    historicos: CASO_1.unidades.map((unidades, i) => ({
      x: i + 1,
      etiqueta: ["Enero", "Febrero", "Marzo", "Abril", "Mayo"][i],
      unidades,
    })),
    lineas: CASO_1.lineas.map((l, i) => ({ ...l, orden: i + 1 })),
  };

  it("con calculados la huella es la misma que antes de HU-11", () => {
    // Obtenida con el código anterior a HU-11 e igual a la guardada en la base.
    expect(huellaEntrada(entrada)).toBe("22c45585bdb50d022364d1085b393c6b96ac8f7139deb037c1c55e96ee2687e8");
  });

  it("con manuales la huella cambia según a y b, no según su formato", () => {
    const manual = huellaEntrada({ ...entrada, coeficientesManuales: { a: "766", b: "80" } });
    expect(manual).not.toBe(huellaEntrada(entrada));
    expect(huellaEntrada({ ...entrada, coeficientesManuales: { a: "766.0000", b: 80 } })).toBe(manual);
    expect(huellaEntrada({ ...entrada, coeficientesManuales: { a: "766.0001", b: "80" } })).not.toBe(manual);
  });

  it("guarda el tipo, a y b manuales", () => {
    const r = prepararCalculo({ ...entrada, coeficientesManuales: { a: "766", b: "80" } });
    if (!r.listo) throw new Error("debía estar listo");
    expect(r.calculo.tipoCoeficientes).toBe("MANUALES");
    expect([r.calculo.a.toString(), r.calculo.b.toString(), r.calculo.total.toString()]).toEqual(["766", "80", "3978"]);
  });
});
