import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  calcularCoeficientes,
  calcularSumatorias,
  ecuacionTexto,
  interpretacion,
} from "@/lib/calculo/minimosCuadrados";

const CASO_1 = [850, 920, 980, 1080, 1170];
const CASO_2 = [210, 230, 228, 255, 270, 281];
const CASO_NEGATIVO = [100, 80, 60, 40, 20];

const aDecimales = (valor: Decimal, decimales: number) =>
  valor.toDecimalPlaces(decimales, Decimal.ROUND_HALF_UP).toFixed(decimales);

describe("Caso 1 – Calzados Andinos (mensual, pares)", () => {
  it("calcula las sumatorias", () => {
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

  it("arma la ecuación y la interpretación con la unidad", () => {
    const { a, b } = calcularCoeficientes(CASO_1);
    expect(ecuacionTexto(a, b)).toBe("Y = 760 + 80X");
    expect(interpretacion(a, b, "pares")).toBe(
      "Cada período se venden en promedio 80 pares más",
    );
  });
});

describe("Caso 2 – Empresa Trimestral (unidades)", () => {
  it("calcula las sumatorias", () => {
    const s = calcularSumatorias(CASO_2);
    expect(s.n.toNumber()).toBe(6);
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
  });

  it("arma la ecuación con coma decimal", () => {
    const { a, b } = calcularCoeficientes(CASO_2);
    expect(ecuacionTexto(a, b)).toBe("Y = 195,4667 + 14,3429X");
    expect(interpretacion(a, b, "unidades")).toBe(
      "Cada período se venden en promedio 14,3429 unidades más",
    );
  });
});

describe("Caso negativo", () => {
  it("calcula b = −20 y a = 120 con interpretación «menos»", () => {
    const { a, b } = calcularCoeficientes(CASO_NEGATIVO);
    expect(b.equals(-20)).toBe(true);
    expect(a.equals(120)).toBe(true);
    expect(ecuacionTexto(a, b)).toBe("Y = 120 − 20X");
    expect(interpretacion(a, b, "pares")).toBe(
      "Cada período se venden en promedio 20 pares menos",
    );
  });
});

describe("b = 0", () => {
  it("interpreta ventas constantes", () => {
    const { a, b } = calcularCoeficientes([500, 500, 500, 500, 500]);
    expect(b.isZero()).toBe(true);
    expect(a.equals(500)).toBe(true);
    expect(interpretacion(a, b, "pares")).toBe(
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
