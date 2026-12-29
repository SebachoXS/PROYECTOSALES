import { describe, expect, it } from "vitest";
import { calcularPresupuesto, construirPresupuesto, D, repartirConRemanente } from "@/lib/calculo";
import { CASO_1, CASO_2 } from "../casos";

const numeros = (valores: ({ toNumber(): number } | null)[]) => valores.map((v) => (v === null ? null : v.toNumber()));

function presupuestoDe(caso: typeof CASO_1 | typeof CASO_2) {
  const r = calcularPresupuesto(caso);
  if (!r.listo || !r.presupuesto) throw new Error("debía calcularse");
  return r.presupuesto;
}

describe("repartirConRemanente", () => {
  it("la última parte recibe el remanente y la suma es el total", () => {
    const r = repartirConRemanente(1240, ["45", "35", "20"]);
    expect(numeros(r.partes)).toEqual([558, 434, 248]);
    expect(r.remanenteNegativo).toBe(false);
  });

  it("redondea HALF_UP las partes que no son la última", () => {
    // 325 × 30 % = 97,5 → 98
    expect(numeros(repartirConRemanente(325, [40, 30, 20, 10]).partes)).toEqual([130, 98, 65, 32]);
  });

  it("detecta el remanente negativo: 4 líneas de 25 % con 2 unidades → 1 / 1 / 1 / −1", () => {
    const r = repartirConRemanente(2, [25, 25, 25, 25]);
    expect(numeros(r.partes)).toEqual([1, 1, 1, -1]);
    expect(r.remanenteNegativo).toBe(true);
  });

  it("una sola línea al 100 % recibe todo", () => {
    expect(numeros(repartirConRemanente(1240, [100]).partes)).toEqual([1240]);
  });
});

describe("Caso 1 – Calzados Andinos", () => {
  const p = presupuestoDe(CASO_1);

  it("distribuye cada período por línea", () => {
    const [damas, caballeros, ninos] = p.lineas;
    expect(numeros(damas.periodos.map((c) => c.unidades))).toEqual([558, 594, 630]);
    expect(numeros(caballeros.periodos.map((c) => c.unidades))).toEqual([434, 462, 490]);
    expect(numeros(ninos.periodos.map((c) => c.unidades))).toEqual([248, 264, 280]);
    expect(damas.periodos.map((c) => c.x)).toEqual([6, 7, 8]);
  });

  it("suma los totales por línea, por período y del horizonte", () => {
    expect(numeros(p.lineas.map((l) => l.totalUnidades))).toEqual([1782, 1386, 792]);
    expect(numeros(p.totalesPorPeriodo.map((c) => c.unidades))).toEqual([1240, 1320, 1400]);
    expect(p.totalUnidades.toNumber()).toBe(3960);
  });

  it("el control «Suma de líneas = total proyectado» cuadra", () => {
    expect(p.controles).toHaveLength(1);
    expect(p.controles[0].nombre).toBe("Suma de líneas = total proyectado");
    expect(p.controles[0].cuadra).toBe(true);
    expect(p.controles[0].esperado.toNumber()).toBe(3960);
  });

  it("las ventas quedan en 0 hasta TI-13.1 y no hay subcategorías", () => {
    expect(p.totalVentas.isZero()).toBe(true);
    expect(p.lineas.every((l) => l.subcategorias.length === 0)).toBe(true);
  });
});

describe("Caso 2 – Empresa Ficticia", () => {
  const p = presupuestoDe(CASO_2);

  it("distribuye cada período por línea", () => {
    const porPeriodo = [0, 1, 2, 3].map((k) => numeros(p.lineas.map((l) => l.periodos[k].unidades)));
    expect(porPeriodo).toEqual([
      [118, 89, 59, 30],
      [124, 93, 62, 31],
      [130, 98, 65, 32],
      [136, 102, 68, 33],
    ]);
  });

  it("suma los totales", () => {
    expect(numeros(p.lineas.map((l) => l.totalUnidades))).toEqual([508, 382, 254, 126]);
    expect(numeros(p.totalesPorPeriodo.map((c) => c.unidades))).toEqual([296, 310, 325, 339]);
    expect(p.totalUnidades.toNumber()).toBe(1270);
    expect(p.controles[0].cuadra).toBe(true);
  });
});

describe("Bloqueos y períodos no válidos", () => {
  it("bloquea con REMANENTE_NEGATIVO y el mensaje del período", () => {
    const filas = [{ x: 6, unidades: D(2), valida: true }];
    const lineas = ["W", "X", "Y", "Z"].map((nombre) => ({ id: nombre, nombre, participacion: 25, precio: 10 }));
    const { motivos } = construirPresupuesto(filas, lineas);
    expect(motivos).toEqual([
      {
        codigo: "REMANENTE_NEGATIVO",
        mensaje:
          "El reparto del período X = 6 deja un remanente negativo en la última línea. Corrige los porcentajes de participación.",
      },
    ]);
  });

  it("calcularPresupuesto devuelve el bloqueo en lugar del presupuesto", () => {
    // Ventas que bajan hasta proyectar 2 unidades en X = 6.
    const r = calcularPresupuesto({
      unidades: [12, 10, 8, 6, 4],
      horizonte: 1,
      lineas: ["W", "X", "Y", "Z"].map((nombre) => ({ id: nombre, nombre, participacion: 25, precio: 10 })),
    });
    expect(r.listo).toBe(false);
    if (!r.listo) expect(r.motivos.map((m) => m.codigo)).toEqual(["REMANENTE_NEGATIVO"]);
  });

  it("no distribuye un período con proyección negativa ni lo suma", () => {
    // Y = 120 − 20X: X = 6 → 0 (válido), X = 7 → −20 (no válido).
    const r = calcularPresupuesto({ unidades: [100, 80, 60, 40, 20], horizonte: 2, lineas: CASO_1.lineas });
    if (!r.listo || !r.presupuesto) throw new Error("debía calcularse");
    const damas = r.presupuesto.lineas[0];
    expect(damas.periodos[1]).toEqual({ x: 7, unidades: null, ventas: null });
    expect(r.presupuesto.totalesPorPeriodo[1]).toEqual({ x: 7, unidades: null, ventas: null });
    expect(r.presupuesto.totalUnidades.toNumber()).toBe(0);
    expect(r.presupuesto.controles[0].cuadra).toBe(true);
  });

  it("sigue bloqueando CP-11 y CP-12 con sus códigos", () => {
    const r = calcularPresupuesto({ unidades: [1, 2, 3], horizonte: 3, lineas: [] });
    expect(r.listo).toBe(false);
    if (!r.listo) {
      expect(r.motivos.map((m) => m.codigo)).toEqual(["HISTORICOS_INVALIDOS", "PARTICIPACION_INVALIDA"]);
    }
  });

  it("con solo participaciones (Sprint 1) calcula sin devolver presupuesto", () => {
    const r = calcularPresupuesto({ unidades: CASO_1.unidades, horizonte: 3, participaciones: [45, 35, 20] });
    expect(r.listo).toBe(true);
    if (r.listo) {
      expect(r.ecuacion).toBe("Y = 760 + 80X");
      expect(r.presupuesto).toBeUndefined();
    }
  });
});
