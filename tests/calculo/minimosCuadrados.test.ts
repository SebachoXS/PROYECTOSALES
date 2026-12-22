import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  calcularCoeficientes,
  calcularSumatorias,
  ecuacionTexto,
  interpretacion,
  pasoX,
  rectaPorPeriodo,
  valorX,
} from "@/lib/calculo/minimosCuadrados";

const CASO_1 = [850, 920, 980, 1080, 1170];
const CASO_2 = [210, 230, 228, 255, 270, 281];
const CASO_NEGATIVO = [100, 80, 60, 40, 20];
const MILES = "\u202F";

const aDecimales = (valor: Decimal, decimales: number) =>
  valor.toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP).toFixed(decimales);

const xs = (n: number) => Array.from({ length: n }, (_, i) => valorX(i + 1, n));

describe("Método de pares e impares: valores de X", () => {
  it("n impar: el período del medio es X = 0 y X va de 1 en 1", () => {
    expect(xs(5)).toEqual([-2, -1, 0, 1, 2]);
    expect(xs(7)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
    expect(pasoX(5)).toBe(1);
  });

  it("n par: X va de 2 en 2 sin cero (supuesto)", () => {
    expect(xs(6)).toEqual([-5, -3, -1, 1, 3, 5]);
    expect(xs(4)).toEqual([-3, -1, 1, 3]);
    expect(pasoX(6)).toBe(2);
  });

  it("continúa la numeración en los períodos proyectados", () => {
    expect([6, 7, 8].map((p) => valorX(p, 5))).toEqual([3, 4, 5]);
    expect([7, 8, 9, 10].map((p) => valorX(p, 6))).toEqual([7, 9, 11, 13]);
  });

  it("ΣX es 0 para cualquier n", () => {
    for (let n = 2; n <= 24; n++) {
      expect(xs(n).reduce((t, x) => t + x, 0)).toBe(0);
    }
  });
});

describe("Caso 1 – Calzados Andinos (n = 5, impar)", () => {
  it("calcula las sumatorias con X = −2 … 2", () => {
    const s = calcularSumatorias(CASO_1);
    expect(s.n.toNumber()).toBe(5);
    expect(s.sumX.toNumber()).toBe(0);
    expect(s.sumY.toNumber()).toBe(5000);
    expect(s.sumX2.toNumber()).toBe(10);
    expect(s.sumXY.toNumber()).toBe(800);
  });

  it("calcula b = ΣXY/ΣX² = 80 y a = ΣY/n = 1 000", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    expect(b.equals(80)).toBe(true);
    expect(a.equals(1000)).toBe(true);
  });

  it("arma la ecuación y la interpretación con la unidad", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    expect(ecuacionTexto(a, b)).toBe(`Y = 1${MILES}000 + 80X`);
    expect(interpretacion(a, b, "pares", pasoX(5))).toBe(
      "Cada período se venden en promedio 80 pares más",
    );
  });

  it("equivale a la recta por número de período Y = 760 + 80·período", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    const r = rectaPorPeriodo(a, b, 5);
    expect(r.a.equals(760)).toBe(true);
    expect(r.b.equals(80)).toBe(true);
  });
});

describe("Caso 2 – Empresa Trimestral (n = 6, par)", () => {
  it("calcula las sumatorias con X = −5, −3, −1, 1, 3, 5", () => {
    const s = calcularSumatorias(CASO_2);
    expect(s.n.toNumber()).toBe(6);
    expect(s.sumX.toNumber()).toBe(0);
    expect(s.sumY.toNumber()).toBe(1474);
    expect(s.sumX2.toNumber()).toBe(70);
    expect(s.sumXY.toNumber()).toBe(502);
  });

  it("calcula b y a a 4 y 6 decimales", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    expect(aDecimales(b, 4)).toBe("7.1714");
    expect(aDecimales(a, 4)).toBe("245.6667");
    expect(aDecimales(b, 6)).toBe("7.171429");
    expect(aDecimales(a, 6)).toBe("245.666667");
  });

  it("arma la ecuación; la interpretación da el cambio por período (2b)", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    expect(ecuacionTexto(a, b)).toBe("Y = 245,6667 + 7,1714X");
    expect(interpretacion(a, b, "unidades", pasoX(6))).toBe(
      "Cada período se venden en promedio 14,3429 unidades más",
    );
  });

  it("equivale a la recta por número de período Y = 195,4667 + 14,3429·período", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    const r = rectaPorPeriodo(a, b, 6);
    expect(aDecimales(r.a, 4)).toBe("195.4667");
    expect(aDecimales(r.b, 4)).toBe("14.3429");
  });
});

describe("Caso negativo", () => {
  it("calcula b = −20 y a = 60 con interpretación «menos»", () => {
    const { a, b } = calcularCoeficientes(CASO_NEGATIVO);
    expect(b.equals(-20)).toBe(true);
    expect(a.equals(60)).toBe(true);
    expect(ecuacionTexto(a, b)).toBe("Y = 60 − 20X");
    expect(interpretacion(a, b, "pares", pasoX(5))).toBe(
      "Cada período se venden en promedio 20 pares menos",
    );
  });
});

describe("b = 0", () => {
  it("interpreta ventas constantes", () => {
    const { a, b } = calcularCoeficientes([500, 500, 500, 500, 500]);
    expect(b.isZero()).toBe(true);
    expect(a.equals(500)).toBe(true);
    expect(interpretacion(a, b, "pares", pasoX(5))).toBe(
      "Las ventas se mantienen constantes en 500 pares por período",
    );
  });
});

describe("Errores", () => {
  it("lanza error con menos de 2 períodos", () => {
    expect(() => calcularCoeficientes([100])).toThrow();
    expect(() => calcularCoeficientes([])).toThrow();
  });
});
