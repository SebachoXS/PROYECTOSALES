import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  calcularCoeficientes,
  calcularCoeficientesParesImpares,
  calcularSumatorias,
  ecuacionAplicada,
  ecuacionTexto,
  interpretacion,
  pasoX,
  rectaPorPeriodo,
  valorX,
} from "@/lib/calculo/minimosCuadrados";

const CASO_1 = [850, 920, 980, 1080, 1170];
const CASO_2 = [210, 230, 228, 255, 270, 281];
const CASO_NEGATIVO = [100, 80, 60, 40, 20];

const aDecimales = (valor: Decimal, decimales: number) =>
  valor.toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP).toFixed(decimales);

const xs = (n: number) => Array.from({ length: n }, (_, i) => valorX(i + 1, n));

describe("Caso 1 – Calzados Andinos (n = 5), igual al Excel", () => {
  it("calcula las sumatorias con X = 1 … 5", () => {
    const s = calcularSumatorias(CASO_1);
    expect(s.n.toNumber()).toBe(5);
    expect(s.sumX.toNumber()).toBe(15);
    expect(s.sumY.toNumber()).toBe(5000);
    expect(s.sumX2.toNumber()).toBe(55);
    expect(s.sumXY.toNumber()).toBe(15800);
  });

  it("calcula b = 80 y a = 760", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    expect(b.equals(80)).toBe(true);
    expect(a.equals(760)).toBe(true);
  });

  it("arma la ecuación, la ecuación aplicada y la interpretación por mes", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    expect(ecuacionTexto(a, b)).toBe("Y = 760 + 80X");
    expect(ecuacionAplicada(a, b, 6)).toBe("Y = 760 + 80(6) = 760 + 480");
    expect(interpretacion(a, b, "pares", "mes")).toBe("Cada mes se venden en promedio 80 pares más");
  });
});

describe("Caso 2 – Empresa Trimestral (n = 6)", () => {
  it("calcula las sumatorias con X = 1 … 6", () => {
    const s = calcularSumatorias(CASO_2);
    expect(s.sumX.toNumber()).toBe(21);
    expect(s.sumY.toNumber()).toBe(1474);
    expect(s.sumX2.toNumber()).toBe(91);
    expect(s.sumXY.toNumber()).toBe(5410);
  });

  it("calcula b y a a 4 y 6 decimales", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    expect(aDecimales(b, 4)).toBe("14.3429");
    expect(aDecimales(a, 4)).toBe("195.4667");
    expect(aDecimales(b, 6)).toBe("14.342857");
    expect(aDecimales(a, 6)).toBe("195.466667");
    expect(ecuacionTexto(a, b)).toBe("Y = 195,47 + 14,34X");
  });

  it("muestra a y b con 2 decimales y la cuenta aplicada cuadra con lo que se ve", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    // 14,34 × 7 = 100,38 (no 100,4, que saldría de b exacto).
    expect(ecuacionAplicada(a, b, 7)).toBe("Y = 195,47 + 14,34(7) = 195,47 + 100,38");
  });
});

describe("Caso negativo y b = 0", () => {
  it("calcula b = −20 y a = 120 con interpretación «menos»", () => {
    const { a, b } = calcularCoeficientes(CASO_NEGATIVO);
    expect(b.equals(-20)).toBe(true);
    expect(a.equals(120)).toBe(true);
    expect(ecuacionTexto(a, b)).toBe("Y = 120 − 20X");
    expect(ecuacionAplicada(a, b, 6)).toBe("Y = 120 − 20(6) = 120 − 120");
    expect(interpretacion(a, b, "pares", "mes")).toBe("Cada mes se venden en promedio 20 pares menos");
  });

  it("interpreta ventas constantes", () => {
    const { a, b } = calcularCoeficientes([500, 500, 500, 500, 500]);
    expect(b.isZero()).toBe(true);
    expect(a.equals(500)).toBe(true);
    expect(interpretacion(a, b, "pares")).toBe("Las ventas se mantienen constantes en 500 pares por período");
  });
});

describe("Comprobación por pares e impares", () => {
  it("n impar: el período del medio es X = 0 y X va de 1 en 1", () => {
    expect(xs(5)).toEqual([-2, -1, 0, 1, 2]);
    expect(pasoX(5)).toBe(1);
  });

  it("n par: X va de 2 en 2 sin cero", () => {
    expect(xs(6)).toEqual([-5, -3, -1, 1, 3, 5]);
    expect(pasoX(6)).toBe(2);
  });

  it("ΣX es 0 para cualquier n", () => {
    for (let n = 2; n <= 24; n++) expect(xs(n).reduce((t, x) => t + x, 0)).toBe(0);
  });

  it("caso 1: b = ΣXY/ΣX² = 800/10 = 80 y a = ΣY/n = 1 000", () => {
    const { sumatorias, a, b } = calcularCoeficientesParesImpares(CASO_1);
    expect(sumatorias.sumX.toNumber()).toBe(0);
    expect(sumatorias.sumX2.toNumber()).toBe(10);
    expect(sumatorias.sumXY.toNumber()).toBe(800);
    expect(b.equals(80)).toBe(true);
    expect(a.equals(1000)).toBe(true);
  });

  it("da las mismas proyecciones que el método principal", () => {
    for (const datos of [CASO_1, CASO_2, CASO_NEGATIVO]) {
      const n = datos.length;
      const general = calcularCoeficientes(datos);
      const centrado = calcularCoeficientesParesImpares(datos);
      for (let p = n + 1; p <= n + 4; p++) {
        const y1 = general.a.plus(general.b.times(p));
        const y2 = centrado.a.plus(centrado.b.times(valorX(p, n)));
        expect(aDecimales(y1, 10)).toBe(aDecimales(y2, 10));
      }
    }
  });

  it("caso 2: equivale a la recta por número de período", () => {
    const { a, b } = calcularCoeficientesParesImpares(CASO_2);
    expect(aDecimales(a, 4)).toBe("245.6667");
    expect(aDecimales(b, 4)).toBe("7.1714");
    const r = rectaPorPeriodo(a, b, 6);
    expect(aDecimales(r.a, 4)).toBe("195.4667");
    expect(aDecimales(r.b, 4)).toBe("14.3429");
  });
});

describe("Errores", () => {
  it("lanza error con menos de 2 períodos", () => {
    expect(() => calcularCoeficientes([100])).toThrow();
    expect(() => calcularCoeficientes([])).toThrow();
  });
});
