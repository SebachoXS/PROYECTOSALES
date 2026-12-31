import { describe, expect, it } from "vitest";
import { huellaEntrada, prepararCalculo, type EntradaCalculo } from "@/lib/calculo/registro";

// Caso 1 del Sprint 1: Calzados Andinos.
const caso1: EntradaCalculo = {
  tipoPeriodo: "MENSUAL",
  horizonte: 3,
  unidadMedida: "pares",
  moneda: "USD",
  historicos: [850, 920, 980, 1080, 1170].map((unidades, i) => ({
    x: i + 1,
    etiqueta: ["Enero", "Febrero", "Marzo", "Abril", "Mayo"][i],
    unidades,
  })),
  lineas: [
    { orden: 1, nombre: "Damas", participacion: "45", precio: "38.00" },
    { orden: 2, nombre: "Caballeros", participacion: "35", precio: "45.00" },
    { orden: 3, nombre: "Niños", participacion: "20", precio: "28.00" },
  ],
};

describe("prepararCalculo", () => {
  it("guarda todas las sumatorias, coeficientes y la proyección del caso 1", () => {
    const r = prepararCalculo(caso1);
    expect(r.listo).toBe(true);
    if (!r.listo) return;
    const c = r.calculo;

    expect(c.metodo).toBe("X_CONSECUTIVA");
    expect(c.paso).toBe(1);
    expect(c.n).toBe(5);
    expect(c.sumX.toString()).toBe("15");
    expect(c.sumY.toString()).toBe("5000");
    expect(c.sumX2.toString()).toBe("55");
    expect(c.sumXY.toString()).toBe("15800");
    expect(c.a.toString()).toBe("760");
    expect(c.b.toString()).toBe("80");
    expect(c.ecuacion).toBe("Y = 760 + 80X");
    expect(c.interpretacion).toBe("Cada mes se venden en promedio 80 pares más");
    expect(c.paresImpares.paso).toBe(1);
    expect(c.paresImpares.sumX2.toString()).toBe("10");
    expect(c.paresImpares.sumXY.toString()).toBe("800");
    expect(c.paresImpares.a.toString()).toBe("1000");
    expect(c.paresImpares.b.toString()).toBe("80");
    expect(c.paresImpares.ecuacion).toBe("Y = 1\u202F000 + 80X");
    expect(c.total.toString()).toBe("3960");
    expect(c.periodosValidos).toBe(3);
    expect(c.advertencias).toEqual([]);
  });

  it("copia la tabla de cálculo (X², XY) y las líneas tal como se usaron", () => {
    const r = prepararCalculo(caso1);
    if (!r.listo) throw new Error("debía estar listo");
    expect(
      r.calculo.historicos.map((h) => [h.x, h.xCentrada, h.unidades, h.x2.toString(), h.xy.toString()]),
    ).toEqual([
      [1, -2, 850, "1", "850"],
      [2, -1, 920, "4", "1840"],
      [3, 0, 980, "9", "2940"],
      [4, 1, 1080, "16", "4320"],
      [5, 2, 1170, "25", "5850"],
    ]);
    expect(r.calculo.historicos[0].etiqueta).toBe("Enero");
    expect(r.calculo.lineas.map((l) => [l.nombre, l.participacion.toString(), l.precio.toString()])).toEqual([
      ["Damas", "45", "38"],
      ["Caballeros", "35", "45"],
      ["Niños", "20", "28"],
    ]);
    expect(
      r.calculo.periodos.map((p) => [p.etiqueta, p.x, p.xCentrada, p.unidades.toString(), p.valida]),
    ).toEqual([
      ["Junio", 6, 3, "1240", true],
      ["Julio", 7, 4, "1320", true],
      ["Agosto", 8, 5, "1400", true],
    ]);
  });

  it("caso 2: a y b con 30 decimales; comprobación con X de 2 en 2", () => {
    const r = prepararCalculo({
      ...caso1,
      horizonte: 4,
      historicos: [210, 230, 228, 255, 270, 281].map((unidades, i) => ({ x: i + 1, etiqueta: null, unidades })),
    });
    if (!r.listo) throw new Error("debía estar listo");
    expect(r.calculo.paso).toBe(1);
    expect(r.calculo.historicos.map((h) => h.xCentrada)).toEqual([-5, -3, -1, 1, 3, 5]);
    expect(r.calculo.ecuacion).toBe("Y = 195,4667 + 14,3429X");
    expect(r.calculo.interpretacion).toBe("Cada mes se venden en promedio 14,3429 pares más");
    expect(r.calculo.a.toString()).toBe("195.466666666666666666666666666667");
    expect(r.calculo.b.toString()).toBe("14.342857142857142857142857142857");
    expect(r.calculo.paresImpares.paso).toBe(2);
    expect(r.calculo.paresImpares.ecuacion).toBe("Y = 245,6667 + 7,1714X");
    expect(r.calculo.periodos.map((p) => p.etiqueta)).toEqual(["Período 7", "Período 8", "Período 9", "Período 10"]);
    expect(r.calculo.total.toString()).toBe("1270");
  });

  it("guarda los períodos negativos como no válidos, con su advertencia", () => {
    const r = prepararCalculo({
      ...caso1,
      horizonte: 8,
      historicos: [500, 400, 300, 200, 100].map((unidades, i) => ({ x: i + 1, etiqueta: null, unidades })),
    });
    if (!r.listo) throw new Error("debía estar listo");
    expect(r.calculo.periodos.some((p) => !p.valida)).toBe(true);
    expect(r.calculo.periodosValidos).toBe(r.calculo.periodos.filter((p) => p.valida).length);
    expect(r.calculo.advertencias.length).toBeGreaterThan(0);
    expect(r.calculo.total.isNegative()).toBe(false);
  });

  it("no prepara nada si faltan datos (CP-11 y CP-12 a la vez)", () => {
    const r = prepararCalculo({ ...caso1, historicos: caso1.historicos.slice(0, 3), lineas: [] });
    expect(r.listo).toBe(false);
    if (!r.listo) expect(r.motivos).toHaveLength(2);
  });
});

describe("huellaEntrada", () => {
  it("es la misma para los mismos datos, aunque cambie el formato de los decimales", () => {
    const otra = { ...caso1, lineas: caso1.lineas.map((l) => ({ ...l, precio: Number(l.precio) })) };
    expect(huellaEntrada(otra)).toBe(huellaEntrada(caso1));
  });

  it("cambia si cambia cualquier dato que se guarda con el cálculo", () => {
    const base = huellaEntrada(caso1);
    expect(huellaEntrada({ ...caso1, horizonte: 4 })).not.toBe(base);
    expect(huellaEntrada({ ...caso1, unidadMedida: "cajas" })).not.toBe(base);
    expect(
      huellaEntrada({ ...caso1, historicos: caso1.historicos.map((h) => ({ ...h, etiqueta: null })) }),
    ).not.toBe(base);
    expect(
      huellaEntrada({ ...caso1, lineas: caso1.lineas.map((l, i) => (i === 0 ? { ...l, precio: "39" } : l)) }),
    ).not.toBe(base);
  });
});

describe("subcategorías en el cálculo guardado (HU-23)", () => {
  const conSubcategorias = (participaciones: string[]): EntradaCalculo => ({
    ...caso1,
    lineas: caso1.lineas.map((l) =>
      l.nombre === "Damas"
        ? {
            ...l,
            subcategorias: participaciones.map((participacion, i) => ({
              nombre: `Sub ${i + 1}`,
              participacion,
              precio: "10",
            })),
          }
        : l,
    ),
  });

  it("se bloquea si no suman 100 %", () => {
    const r = prepararCalculo(conSubcategorias(["30", "65"]));
    expect(r).toEqual({
      listo: false,
      motivos: ["Las subcategorías de «Damas» suman 95 % y deben sumar exactamente 100 %."],
    });
  });

  it("si suman 100 % no cambian la proyección ni la huella", () => {
    const r = prepararCalculo(conSubcategorias(["30", "70"]));
    if (!r.listo) throw new Error("debía estar listo");
    expect(r.calculo.total.toString()).toBe("3960");
    expect(r.calculo.huella).toBe(huellaEntrada(caso1));
  });
});
