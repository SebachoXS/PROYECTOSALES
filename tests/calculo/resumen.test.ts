import { describe, expect, it } from "vitest";
import {
  D,
  calcularPresupuesto,
  construirPresupuesto,
  construirResumen,
  redondearHalfUp,
  type EntradaCalculo,
  type FilaProyeccion,
  type LineaEntrada,
  type Resumen,
} from "@/lib/calculo";
import { resumirEscenario } from "@/lib/calculo/resumen";
import { CASO_1, CASO_2 } from "../casos";

/** Valor con 2 decimales (half-up) como texto, igual que se mostrará. */
const dos = (v: { toString(): string } | null) => (v === null ? null : redondearHalfUp(v.toString(), 2).toFixed(2));

function resumenDe(entrada: EntradaCalculo): Resumen {
  const r = calcularPresupuesto(entrada);
  if (!r.listo || !r.resumen) throw new Error("debía calcularse con resumen");
  return r.resumen;
}

/** Resumen armado directamente desde filas de proyección (para casos de borde). */
function resumenDesdeFilas(filas: FilaProyeccion[], lineas: LineaEntrada[]): Resumen {
  const { presupuesto, motivos } = construirPresupuesto(filas, lineas);
  expect(motivos).toEqual([]);
  return construirResumen(presupuesto);
}

const fila = (x: number, unidades: number): FilaProyeccion => ({ x, unidades: D(unidades), valida: unidades >= 0 });

describe("construirResumen – Caso 1 (PA-14.2, PA-14.3)", () => {
  const r = resumenDe(CASO_1);

  it("totales, precio promedio 38,45, crecimiento 12,90 % y línea líder Damas", () => {
    expect(r.totalUnidades.toString()).toBe("3960");
    expect(dos(r.totalVentas)).toBe("152262.00");
    expect(dos(r.precioPromedio)).toBe("38.45");
    expect(dos(r.crecimiento)).toBe("12.90");
    expect(r.lineaLider?.nombre).toBe("Damas");
    expect(r.lineaLider?.id).toBe(CASO_1.lineas[0].id);
    expect(dos(r.lineaLider?.ventas ?? null)).toBe("67716.00");
    expect(r.cuadra).toBe(true);
  });

  it("calcula sin redondear: el redondeo es solo al mostrar", () => {
    // 53 830 − 47 678 = 6 152; 6 152 ÷ 47 678 × 100 = 12,9032…
    expect(r.crecimiento?.toFixed(4)).toBe("12.9032");
  });
});

describe("construirResumen – Caso 2 (PA-14.2, PA-14.3)", () => {
  const r = resumenDe(CASO_2);

  it("precio promedio 11,98, crecimiento 14,87 % y línea líder A (6 350,00)", () => {
    expect(r.totalUnidades.toString()).toBe("1270");
    expect(dos(r.totalVentas)).toBe("15210.50");
    expect(dos(r.precioPromedio)).toBe("11.98");
    expect(dos(r.crecimiento)).toBe("14.87");
    expect(r.lineaLider?.nombre).toBe("A");
    expect(dos(r.lineaLider?.ventas ?? null)).toBe("6350.00");
    expect(r.cuadra).toBe(true);
  });
});

describe("construirResumen – casos de borde", () => {
  it("h = 1: crecimiento null (No aplica)", () => {
    const r = resumenDe({ ...CASO_1, horizonte: 1 });
    expect(r.crecimiento).toBeNull();
    expect(r.totalUnidades.toString()).toBe("1240");
    expect(dos(r.precioPromedio)).toBe("38.45");
  });

  it("unidades 0: precio promedio, crecimiento y línea líder null", () => {
    const r = resumenDesdeFilas([fila(6, 0), fila(7, 0)], CASO_1.lineas);
    expect(r.totalUnidades.isZero()).toBe(true);
    expect(r.precioPromedio).toBeNull();
    expect(r.crecimiento).toBeNull();
    expect(r.lineaLider).toBeNull();
  });

  it("empate en la línea líder: gana la de menor orden", () => {
    const lineas: LineaEntrada[] = [
      { id: "l1", nombre: "Primera", participacion: 50, precio: 10 },
      { id: "l2", nombre: "Segunda", participacion: 50, precio: 10 },
    ];
    const r = resumenDesdeFilas([fila(6, 100), fila(7, 120)], lineas);
    expect(r.lineaLider).toMatchObject({ id: "l1", nombre: "Primera" });
    expect(dos(r.lineaLider?.ventas ?? null)).toBe("1100.00");
  });

  it("una línea posterior con más ventas sí es líder", () => {
    const lineas: LineaEntrada[] = [
      { id: "l1", nombre: "Primera", participacion: 30, precio: 10 },
      { id: "l2", nombre: "Segunda", participacion: 70, precio: 10 },
    ];
    expect(resumenDesdeFilas([fila(6, 100)], lineas).lineaLider?.id).toBe("l2");
  });

  it("el crecimiento usa el primer y el último período válidos", () => {
    const lineas: LineaEntrada[] = [{ id: "u", nombre: "Única", participacion: 100, precio: 2 }];
    const r = resumenDesdeFilas([fila(6, -10), fila(7, 100), fila(8, 200)], lineas);
    // Ventas válidas: 200 (X = 7) y 400 (X = 8) → (400 − 200) ÷ 200 × 100 = 100 %.
    expect(dos(r.crecimiento)).toBe("100.00");
    expect(r.totalUnidades.toString()).toBe("300");
  });

  it("solo un período válido: crecimiento null", () => {
    const lineas: LineaEntrada[] = [{ id: "u", nombre: "Única", participacion: 100, precio: 2 }];
    expect(resumenDesdeFilas([fila(6, -5), fila(7, 50)], lineas).crecimiento).toBeNull();
  });

  it("ventas del primer período en 0: crecimiento null", () => {
    const lineas: LineaEntrada[] = [{ id: "u", nombre: "Única", participacion: 100, precio: 3 }];
    expect(resumenDesdeFilas([fila(6, 0), fila(7, 40)], lineas).crecimiento).toBeNull();
  });

  it("cuadra es false si algún control no cuadra", () => {
    const { presupuesto } = construirPresupuesto([fila(6, 100)], CASO_1.lineas);
    const alterado = {
      ...presupuesto,
      controles: [...presupuesto.controles, { ...presupuesto.controles[0], cuadra: false }],
    };
    expect(construirResumen(alterado).cuadra).toBe(false);
  });

  it("sin líneas (solo participaciones) no se arma resumen", () => {
    const r = calcularPresupuesto({ unidades: CASO_1.unidades, horizonte: 3, participaciones: [45, 35, 20] });
    expect(r.listo && r.resumen).toBeUndefined();
  });
});

describe("resumirEscenario", () => {
  it("caso 1 listo: ecuación, total 3 960 y proyección", () => {
    const r = resumirEscenario([850, 920, 980, 1080, 1170], ["45", "35", "20"], 3);
    expect(r.listo).toBe(true);
    if (r.listo) {
      expect(r.ecuacion).toBe("Y = 760 + 80X");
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
