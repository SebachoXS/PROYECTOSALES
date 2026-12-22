import { describe, expect, it } from "vitest";
import { resumirEscenario } from "@/lib/calculo/resumen";

describe("resumirEscenario", () => {
  it("caso 1 listo: ecuación, total 3 960 y proyección", () => {
    const r = resumirEscenario([850, 920, 980, 1080, 1170], ["45", "35", "20"], 3);
    expect(r.listo).toBe(true);
    if (r.listo) {
      expect(r.ecuacion).toBe("Y = 1\u202F000 + 80X");
      expect(r.total.toNumber()).toBe(3960);
      expect(r.proyectados).toEqual([1240, 1320, 1400]);
    }
  });

  it("bloqueado con los dos motivos (CP-12 y CP-11)", () => {
    const r = resumirEscenario([1, 2, 3, 4], ["45", "35", "19.99"], 3);
    expect(r).toEqual({
      listo: false,
      motivos: [
        "Se necesitan al menos 5 períodos históricos; hay 4.",
        "La participación suma 99,99 %; debe sumar 100 %.",
      ],
    });
  });

  it("sin líneas también bloquea", () => {
    const r = resumirEscenario([1, 2, 3, 4, 5], [], 3);
    expect(r.listo).toBe(false);
  });
});
