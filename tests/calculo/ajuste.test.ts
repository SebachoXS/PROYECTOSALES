import { describe, expect, it } from "vitest";
import Decimal from "decimal.js";
import {
  advertenciaAjuste,
  calcularAjuste,
  clasificarR2,
} from "@/lib/calculo";

describe("calcularAjuste", () => {
  it.each([
    ["caso 1", [850, 920, 980, 1080, 1170], "0.9907", "ALTA"],
    ["caso 2", [210, 230, 228, 255, 270, 281], "0.9581", "ALTA"],
    ["media", [100, 115, 110, 130, 125], "0.7412", "MEDIA"],
    ["baja 1", [100, 120, 115, 140, 130], "0.6957", "BAJA"],
    ["baja 2", [100, 130, 110, 150, 140], "0.5814", "BAJA"],
  ])("clasifica %s", (_nombre, unidades, esperado, confiabilidad) => {
    const ajuste = calcularAjuste(unidades);
    expect(ajuste).not.toBeNull();
    expect(ajuste?.r2.toFixed(4)).toBe(esperado);
    expect(ajuste?.confiabilidad).toBe(confiabilidad);
  });

  it("devuelve null si todas las ventas son iguales", () => {
    expect(calcularAjuste([100, 100, 100, 100, 100])).toBeNull();
  });
});

describe("clasificarR2", () => {
  it.each([
    [0.9, "ALTA"],
    [0.8999999999999999, "MEDIA"],
    [0.7, "MEDIA"],
    [0.6999999999999999, "BAJA"],
  ])("clasifica el límite %s", (r2, esperado) => {
    expect(clasificarR2(new Decimal(r2))).toBe(esperado);
  });
});

describe("advertenciaAjuste", () => {
  it("devuelve la advertencia exacta para confiabilidad baja", () => {
    const ajuste = calcularAjuste([100, 130, 110, 150, 140]);
    expect(advertenciaAjuste(ajuste)).toBe(
      "El ajuste es bajo (R² = 0,5814). Revise las ventas históricas antes de usar la proyección.",
    );
  });
});
