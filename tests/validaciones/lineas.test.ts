import { describe, expect, it } from "vitest";
import { esquemaLinea, validarLineas, validarParticipacion } from "@/lib/validaciones/lineas";

const p = (...valores: string[]) => valores.map((participacion) => ({ participacion }));

describe("validarParticipacion (CP-11)", () => {
  it("45 / 35 / 20 es válido", () => {
    expect(validarParticipacion(p("45", "35", "20"))).toEqual([]);
  });

  it("33,33 / 33,33 / 33,34 es válido (decimal.js, sin errores de coma flotante)", () => {
    expect(validarParticipacion(p("33.33", "33.33", "33.34"))).toEqual([]);
  });

  it("45 / 35 / 19,99 → CP-11", () => {
    expect(validarParticipacion(p("45", "35", "19.99"))).toEqual([
      "La participación suma 99,99 %; debe sumar 100 %.",
    ]);
  });

  it("sin líneas → error", () => {
    expect(validarParticipacion([])).toEqual(["Registre al menos una línea de producto."]);
  });
});

describe("esquemaLinea – precio", () => {
  const linea = (precio: string) => ({ nombre: "Damas", participacion: "45", precio });

  it("rechaza precios mayores que el máximo de la columna", () => {
    expect(esquemaLinea.safeParse(linea("1000000000")).success).toBe(true);
    expect(esquemaLinea.safeParse(linea("1000000000.01")).success).toBe(false);
  });

  it("rechaza 0, −1 y 10,555", () => {
    expect(esquemaLinea.safeParse(linea("0")).success).toBe(false);
    expect(esquemaLinea.safeParse(linea("-1")).success).toBe(false);
    expect(esquemaLinea.safeParse(linea("10,555")).success).toBe(false);
  });

  it("acepta 38,00 y 5.75", () => {
    expect(esquemaLinea.safeParse(linea("38,00"))).toMatchObject({ success: true, data: { precio: "38" } });
    expect(esquemaLinea.safeParse(linea("5.75"))).toMatchObject({ success: true, data: { precio: "5.75" } });
  });
});

describe("esquemaLinea – participación", () => {
  const linea = (participacion: string) => ({ nombre: "Damas", participacion, precio: "38" });

  it("rechaza 0, más de 100 y más de 2 decimales", () => {
    expect(esquemaLinea.safeParse(linea("0")).success).toBe(false);
    expect(esquemaLinea.safeParse(linea("100.01")).success).toBe(false);
    expect(esquemaLinea.safeParse(linea("33.333")).success).toBe(false);
  });

  it("acepta 100 y 33,33", () => {
    expect(esquemaLinea.safeParse(linea("100")).success).toBe(true);
    expect(esquemaLinea.safeParse(linea("33,33")).success).toBe(true);
  });
});

describe("validarLineas", () => {
  it("rechaza nombres repetidos en el escenario", () => {
    const r = validarLineas([
      { nombre: "Damas", participacion: "50", precio: "38" },
      { nombre: " damas ", participacion: "50", precio: "40" },
    ]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores[1].nombre).toContain("repetida");
  });

  it("marca el error junto a la celda del precio", () => {
    const r = validarLineas([{ nombre: "Damas", participacion: "100", precio: "0" }]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores[0].precio).toBe("El precio debe ser mayor que 0.");
  });
});
