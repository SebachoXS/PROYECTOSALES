import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";

describe("Configuración de decimal.js", () => {
  it("redondea 2,5 con HALF_UP a 3", () => {
    const resultado = new Decimal(2.5)
      .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
      .toNumber();

    expect(resultado).toBe(3);
  });
});
