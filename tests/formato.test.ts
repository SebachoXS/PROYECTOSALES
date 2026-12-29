import { describe, expect, it } from "vitest";
import { formatearDecimal, formatearEntero, formatearUSD } from "@/lib/formato";

describe("formato", () => {
  it("1240 → «1 240» con espacio fino U+202F", () => {
    expect(formatearEntero(1240)).toBe("1\u202F240");
    expect(formatearEntero(3960)).toBe("3\u202F960");
    expect(formatearEntero(5000)).toBe("5\u202F000");
    expect(formatearEntero(296)).toBe("296");
  });

  it("14,342857 a 4 decimales → «14,3429»", () => {
    expect(formatearDecimal("14.342857142857", 4)).toBe("14,3429");
    expect(formatearDecimal("195.466666667", 4)).toBe("195,4667");
  });

  it("80 → «80» sin ceros sobrantes", () => {
    expect(formatearDecimal(80, 4, { sinCerosSobrantes: true })).toBe("80");
    expect(formatearDecimal(760, 4, { sinCerosSobrantes: true })).toBe("760");
  });

  it("mantiene los decimales fijos cuando no se pide quitarlos", () => {
    expect(formatearDecimal(1240, 2)).toBe("1\u202F240,00");
  });

  it("negativos con signo menos", () => {
    expect(formatearEntero(-20)).toBe("−20");
    expect(formatearEntero(0)).toBe("0");
  });

  it("USD con 2 decimales", () => {
    expect(formatearUSD(152262)).toBe("152\u202F262,00 USD");
  });
});
