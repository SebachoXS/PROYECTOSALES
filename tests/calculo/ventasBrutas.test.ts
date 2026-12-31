import { describe, expect, it } from "vitest";
import { calcularPresupuesto, type Presupuesto } from "@/lib/calculo";
import { CASO_1, CASO_2 } from "../casos";

/** Importes como texto con 2 decimales, para comparar exacto. */
const importes = (valores: ({ toFixed(d: number): string } | null)[]) =>
  valores.map((v) => (v === null ? null : v.toFixed(2)));

function presupuestoDe(entrada: Parameters<typeof calcularPresupuesto>[0]): Presupuesto {
  const r = calcularPresupuesto(entrada);
  if (!r.listo || !r.presupuesto) throw new Error("debía calcularse");
  return r.presupuesto;
}

describe("Caso 1 – Calzados Andinos (PA-13.1)", () => {
  const p = presupuestoDe(CASO_1);
  const [damas, caballeros, ninos] = p.lineas;

  it("valora cada línea y período: unidades × precio", () => {
    expect(importes(damas.periodos.map((c) => c.ventas))).toEqual(["21204.00", "22572.00", "23940.00"]);
    expect(importes(caballeros.periodos.map((c) => c.ventas))).toEqual(["19530.00", "20790.00", "22050.00"]);
    expect(importes(ninos.periodos.map((c) => c.ventas))).toEqual(["6944.00", "7392.00", "7840.00"]);
  });

  it("suma los totales por línea, por período y del horizonte", () => {
    expect(importes(p.lineas.map((l) => l.totalVentas))).toEqual(["67716.00", "62370.00", "22176.00"]);
    expect(importes(p.totalesPorPeriodo.map((c) => c.ventas))).toEqual(["47678.00", "50754.00", "53830.00"]);
    expect(p.totalVentas.toFixed(2)).toBe("152262.00");
  });

  it("el control «Ventas por líneas = ventas por períodos» cuadra (PA-13.3)", () => {
    const control = p.controles.find((c) => c.nombre === "Ventas por líneas = ventas por períodos");
    expect(control?.cuadra).toBe(true);
    expect(control?.esperado.toFixed(2)).toBe("152262.00");
    expect(control?.obtenido.toFixed(2)).toBe("152262.00");
    expect(p.controles.every((c) => c.cuadra)).toBe(true);
  });
});

describe("Caso 2 – Empresa Ficticia (PA-13.2)", () => {
  const p = presupuestoDe(CASO_2);

  it("valora cada celda, incluidos precios con centavos", () => {
    const porPeriodo = [0, 1, 2, 3].map((k) => importes(p.lineas.map((l) => l.periodos[k].ventas)));
    expect(porPeriodo).toEqual([
      ["1475.00", "712.00", "1180.00", "172.50"],
      ["1550.00", "744.00", "1240.00", "178.25"],
      ["1625.00", "784.00", "1300.00", "184.00"],
      ["1700.00", "816.00", "1360.00", "189.75"],
    ]);
  });

  it("suma los totales", () => {
    expect(importes(p.totalesPorPeriodo.map((c) => c.ventas))).toEqual([
      "3539.50",
      "3712.25",
      "3893.00",
      "4065.75",
    ]);
    expect(importes(p.lineas.map((l) => l.totalVentas))).toEqual(["6350.00", "3056.00", "5080.00", "724.50"]);
    expect(p.totalVentas.toFixed(2)).toBe("15210.50");
    expect(p.controles.every((c) => c.cuadra)).toBe(true);
  });
});

describe("Casos de borde", () => {
  it("precio con centavos: 3 unidades a 0,99 = 2,97 exacto", () => {
    const p = presupuestoDe({
      unidades: [3, 3, 3, 3, 3],
      horizonte: 1,
      lineas: [{ id: "u", nombre: "Única", participacion: 100, precio: "0.99" }],
    });
    expect(p.lineas[0].periodos[0].ventas?.toFixed(2)).toBe("2.97");
    expect(p.totalVentas.toFixed(2)).toBe("2.97");
  });

  it("un período con proyección negativa no se valora ni entra a los totales", () => {
    // Y = 120 − 20X: X = 6 → 0 (válido), X = 7 → −20 (no válido).
    const p = presupuestoDe({ unidades: [100, 80, 60, 40, 20], horizonte: 2, lineas: CASO_1.lineas });
    expect(p.lineas[0].periodos[1].ventas).toBeNull();
    expect(p.totalesPorPeriodo[1].ventas).toBeNull();
    expect(p.totalVentas.toFixed(2)).toBe("0.00");
    expect(p.controles.every((c) => c.cuadra)).toBe(true);
  });
});
