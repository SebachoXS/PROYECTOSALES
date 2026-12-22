import { describe, expect, it } from "vitest";
import { calcularCoeficientes } from "@/lib/calculo/minimosCuadrados";
import { proyectar } from "@/lib/calculo/proyeccion";
import { redondearHalfUp } from "@/lib/calculo/redondeo";

const unidadesDe = (r: ReturnType<typeof proyectar>) =>
  r.periodos.map((p) => p.unidades.toNumber());

describe("Proyección", () => {
  it("caso 1: 1 240 / 1 320 / 1 400, total 3 960", () => {
    const { a, b } = calcularCoeficientes([850, 920, 980, 1080, 1170]);
    const r = proyectar(a, b, 5, 3);
    expect(r.periodos.map((p) => p.x)).toEqual([6, 7, 8]);
    expect(r.periodos.map((p) => p.xCentrada)).toEqual([3, 4, 5]);
    expect(unidadesDe(r)).toEqual([1240, 1320, 1400]);
    expect(r.total.toNumber()).toBe(3960);
    expect(r.advertencias).toEqual([]);
  });

  it("caso 2: 296 / 310 / 325 / 339, total 1 270", () => {
    const { a, b } = calcularCoeficientes([210, 230, 228, 255, 270, 281]);
    const r = proyectar(a, b, 6, 4);
    expect(r.periodos.map((p) => p.xCentrada)).toEqual([7, 9, 11, 13]);
    expect(unidadesDe(r)).toEqual([296, 310, 325, 339]);
    expect(r.total.toNumber()).toBe(1270);
  });

  it("caso negativo: 0 / −20 / −40, total 0 y 2 no válidos", () => {
    const { a, b } = calcularCoeficientes([100, 80, 60, 40, 20]);
    const r = proyectar(a, b, 5, 3);
    expect(unidadesDe(r)).toEqual([0, -20, -40]);
    expect(r.periodos.map((p) => p.valida)).toEqual([true, false, false]);
    expect(r.total.toNumber()).toBe(0);
    expect(r.advertencias).toHaveLength(2);
  });

  it("h = 0 y h = 13 lanzan error", () => {
    expect(() => proyectar(760, 80, 5, 0)).toThrow();
    expect(() => proyectar(760, 80, 5, 13)).toThrow();
  });

  it("h = 7 agrega advertencia de incertidumbre; h = 6 no", () => {
    expect(proyectar(760, 80, 5, 7).advertencias.join(" ")).toContain("incertidumbre");
    expect(proyectar(760, 80, 5, 6).advertencias).toEqual([]);
  });
});

describe("Redondeo HALF_UP", () => {
  it("2,5 → 3; 1 239,5 → 1 240; −2,5 → −3", () => {
    expect(redondearHalfUp("2.5").toNumber()).toBe(3);
    expect(redondearHalfUp("1239.5").toNumber()).toBe(1240);
    expect(redondearHalfUp("-2.5").toNumber()).toBe(-3);
  });

  it("redondea a los decimales pedidos", () => {
    expect(redondearHalfUp("14.342857", 4).toFixed()).toBe("14.3429");
  });
});
