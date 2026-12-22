import { describe, expect, it } from "vitest";
import {
  esquemaFilaHistorico,
  renumerar,
  validarFilas,
  validarParaCalculo,
} from "@/lib/validaciones/historicos";

const unidadesValidas = (unidades: string) =>
  esquemaFilaHistorico.safeParse({ etiqueta: "", unidades }).success;

describe("esquemaFilaHistorico – unidades", () => {
  it("rechaza −5, vacío y 2,5", () => {
    expect(unidadesValidas("-5")).toBe(false);
    expect(unidadesValidas("")).toBe(false);
    expect(unidadesValidas("2,5")).toBe(false);
    expect(unidadesValidas("2.5")).toBe(false);
  });

  it("acepta 0 y enteros positivos", () => {
    expect(unidadesValidas("0")).toBe(true);
    expect(unidadesValidas("1170")).toBe(true);
  });

  it("acepta espacios como separador de miles («1 240», U+202F)", () => {
    const r = validarFilas([
      { etiqueta: "", unidades: "1 240" },
      { etiqueta: "", unidades: "1\u202F320" },
    ]);
    expect(r).toEqual({
      ok: true,
      datos: [
        { etiqueta: null, unidades: 1240 },
        { etiqueta: null, unidades: 1320 },
      ],
    });
  });

  it("devuelve mensajes claros por celda", () => {
    const r = validarFilas([
      { etiqueta: "Enero", unidades: "850" },
      { etiqueta: "Febrero", unidades: "-5" },
      { etiqueta: "Marzo", unidades: "" },
      { etiqueta: "Abril", unidades: "2,5" },
    ]);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errores[0]).toBeUndefined();
      expect(r.errores[1].unidades).toBe("Las unidades no pueden ser negativas.");
      expect(r.errores[2].unidades).toBe("Las unidades son obligatorias.");
      expect(r.errores[3].unidades).toBe("Las unidades deben ser un número entero.");
    }
  });

  it("etiqueta vacía se guarda como null y más de 40 caracteres se rechaza", () => {
    const r = validarFilas([{ etiqueta: "  ", unidades: "10" }]);
    expect(r).toEqual({ ok: true, datos: [{ etiqueta: null, unidades: 10 }] });
    expect(validarFilas([{ etiqueta: "x".repeat(41), unidades: "10" }]).ok).toBe(false);
  });
});

describe("validarParaCalculo (CP-12)", () => {
  it("4 períodos → error", () => {
    expect(validarParaCalculo([1, 2, 3, 4])).toEqual([
      "Se necesitan al menos 5 períodos históricos; hay 4.",
    ]);
  });

  it("5 períodos → sin error", () => {
    expect(validarParaCalculo([1, 2, 3, 4, 5])).toEqual([]);
  });
});

describe("renumerar", () => {
  it("tras eliminar el período 3 de 6 queda X = 1..5 sin huecos", () => {
    const filas = [1, 2, 3, 4, 5, 6].map((x) => ({ x, unidades: x * 100 }));
    const sinTercero = filas.filter((f) => f.x !== 3);
    const resultado = renumerar(sinTercero);
    expect(resultado.map((f) => f.x)).toEqual([1, 2, 3, 4, 5]);
    expect(resultado.map((f) => f.unidades)).toEqual([100, 200, 400, 500, 600]);
  });
});
