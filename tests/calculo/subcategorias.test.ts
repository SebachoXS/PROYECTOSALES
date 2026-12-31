import { describe, expect, it } from "vitest";
import {
  D,
  calcularPresupuesto,
  construirPresupuesto,
  redondearHalfUp,
  validarSubcategorias,
  type EntradaCalculo,
  type FilaProyeccion,
  type LineaEntrada,
} from "@/lib/calculo";
import { CASO_1, CASO_3 } from "../casos";

/** Valores como texto con 2 decimales (half-up), igual que se mostrarán. */
const dos = (v: { toString(): string } | null) => (v === null ? null : redondearHalfUp(v.toString(), 2).toFixed(2));
const enteros = (valores: ({ toString(): string } | null)[]) => valores.map((v) => (v === null ? null : v.toString()));

function calcular(entrada: EntradaCalculo) {
  const r = calcularPresupuesto(entrada);
  if (!r.listo || !r.presupuesto || !r.resumen) throw new Error("debía calcularse");
  return { presupuesto: r.presupuesto, resumen: r.resumen };
}

const fila = (x: number, unidades: number): FilaProyeccion => ({ x, unidades: D(unidades), valida: unidades >= 0 });

describe("Caso 3 – Damas con subcategorías (PA-23.1, PA-23.2)", () => {
  const { presupuesto: p, resumen } = calcular(CASO_3);
  const [damas, caballeros, ninos] = p.lineas;
  const [botas, casual, sandalias] = damas.subcategorias;

  it("reparte las unidades de Damas entre sus subcategorías; la última recibe el remanente", () => {
    expect(enteros(damas.periodos.map((c) => c.unidades))).toEqual(["558", "594", "630"]);
    expect(enteros(botas.periodos.map((c) => c.unidades))).toEqual(["167", "178", "189"]);
    expect(enteros(casual.periodos.map((c) => c.unidades))).toEqual(["279", "297", "315"]);
    expect(enteros(sandalias.periodos.map((c) => c.unidades))).toEqual(["112", "119", "126"]);
    expect(enteros([botas.totalUnidades, casual.totalUnidades, sandalias.totalUnidades])).toEqual(["534", "891", "357"]);
  });

  it("valora cada subcategoría con su precio y Damas es la suma (sin usar su precio)", () => {
    expect(dos(botas.periodos[0].ventas)).toBe("9185.00"); // 167 × 55
    expect(damas.periodos.map((c) => dos(c.ventas))).toEqual(["21750.00", "23160.00", "24570.00"]);
    expect(dos(damas.totalVentas)).toBe("69480.00");
  });

  it("las demás líneas no cambian y los totales coinciden con C.2", () => {
    expect(dos(caballeros.totalVentas)).toBe("62370.00");
    expect(dos(ninos.totalVentas)).toBe("22176.00");
    expect(caballeros.subcategorias).toEqual([]);
    expect(p.totalesPorPeriodo.map((c) => dos(c.ventas))).toEqual(["48224.00", "51342.00", "54460.00"]);
    expect(dos(p.totalVentas)).toBe("154026.00");
    expect(p.totalUnidades.toString()).toBe("3960");
  });

  it("agrega el control de subcategorías y todos cuadran (PA-23.3)", () => {
    expect(p.controles.map((c) => c.nombre)).toEqual([
      "Suma de líneas = total proyectado",
      "Subcategorías de Damas = unidades de la línea",
      "Ventas por líneas = ventas por períodos",
    ]);
    const control = p.controles[1];
    expect(enteros([control.esperado, control.obtenido])).toEqual(["1782", "1782"]);
    expect(p.controles.every((c) => c.cuadra)).toBe(true);
  });

  it("resumen: precio promedio 38,90, crecimiento 12,93 % y línea líder Damas", () => {
    expect(dos(resumen.precioPromedio)).toBe("38.90");
    expect(dos(resumen.crecimiento)).toBe("12.93");
    expect(resumen.lineaLider?.nombre).toBe("Damas");
    expect(dos(resumen.lineaLider?.ventas ?? null)).toBe("69480.00");
    expect(resumen.cuadra).toBe(true);
  });
});

describe("Líneas sin subcategorías", () => {
  it("dan exactamente el caso 1 (152 262,00) y no agregan controles", () => {
    const { presupuesto: p } = calcular(CASO_1);
    expect(dos(p.totalVentas)).toBe("152262.00");
    expect(p.controles).toHaveLength(2);
    expect(p.lineas.every((l) => l.subcategorias.length === 0)).toBe(true);
  });

  it("una lista de subcategorías vacía cuenta como sin subcategorías", () => {
    const lineas = CASO_1.lineas.map((l) => ({ ...l, subcategorias: [] }));
    expect(dos(calcular({ ...CASO_1, lineas }).presupuesto.totalVentas)).toBe("152262.00");
    expect(validarSubcategorias(lineas)).toEqual([]);
  });
});

describe("Bloqueos por subcategorías", () => {
  it("dos líneas con subcategorías que no suman 100 %: un motivo por cada una, a la vez", () => {
    const lineas: LineaEntrada[] = CASO_3.lineas.map((l: LineaEntrada) => {
      if (l.id === "damas") {
        return { ...l, subcategorias: [{ ...l.subcategorias![0], participacion: "25" }, ...l.subcategorias!.slice(1)] };
      }
      if (l.id === "caballeros") {
        return {
          ...l,
          subcategorias: [
            { id: "formal", nombre: "Formal", participacion: "60", precio: "50" },
            { id: "deportivo", nombre: "Deportivo", participacion: "40.5", precio: "40" },
          ],
        };
      }
      return l;
    });
    const r = calcularPresupuesto({ ...CASO_1, lineas });
    expect(r).toEqual({
      listo: false,
      motivos: [
        {
          codigo: "SUBCATEGORIAS_INCOMPLETAS",
          mensaje: "Las subcategorías de «Damas» suman 95 % y deben sumar exactamente 100 %.",
        },
        {
          codigo: "SUBCATEGORIAS_INCOMPLETAS",
          mensaje: "Las subcategorías de «Caballeros» suman 100,5 % y deben sumar exactamente 100 %.",
        },
      ],
    });
  });

  it("se muestran junto con los demás motivos (históricos y participación)", () => {
    const lineas: LineaEntrada[] = CASO_3.lineas.map((l: LineaEntrada, i) =>
      i === 0
        ? { ...l, participacion: "44", subcategorias: l.subcategorias!.slice(0, 2) }
        : l,
    );
    const r = calcularPresupuesto({ unidades: [1, 2, 3, 4], horizonte: 3, lineas });
    expect(r.listo).toBe(false);
    expect(r.motivos.map((m) => m.codigo)).toEqual([
      "HISTORICOS_INVALIDOS",
      "PARTICIPACION_INVALIDA",
      "SUBCATEGORIAS_INCOMPLETAS",
    ]);
  });

  it("remanente negativo en la última subcategoría bloquea el cálculo", () => {
    const lineas: LineaEntrada[] = [
      {
        id: "u",
        nombre: "Única",
        participacion: 100,
        precio: 10,
        subcategorias: [
          { id: "s1", nombre: "S1", participacion: 50, precio: 10 },
          { id: "s2", nombre: "S2", participacion: 50, precio: 10 },
          { id: "s3", nombre: "S3", participacion: 0, precio: 10 },
        ],
      },
    ];
    // 1 unidad: 0,5 → 1 y 0,5 → 1; a la última le queda 1 − 2 = −1.
    const { presupuesto, motivos } = construirPresupuesto([fila(6, 1)], lineas);
    expect(motivos).toEqual([
      {
        codigo: "REMANENTE_NEGATIVO",
        mensaje:
          "El reparto de las subcategorías de «Única» en el período X = 6 deja un remanente negativo en la última subcategoría. Corrige los porcentajes de las subcategorías.",
      },
    ]);
    expect(enteros(presupuesto.lineas[0].subcategorias.map((s) => s.periodos[0].unidades))).toEqual(["1", "1", "-1"]);
  });

  it("un período no válido no se reparte entre subcategorías", () => {
    const { presupuesto, motivos } = construirPresupuesto([fila(6, -5), fila(7, 100)], CASO_3.lineas);
    expect(motivos).toEqual([]);
    const botas = presupuesto.lineas[0].subcategorias[0];
    expect(botas.periodos[0]).toEqual({ x: 6, unidades: null, ventas: null });
    expect(botas.periodos[1].unidades?.toString()).toBe("14"); // 45 × 30 % = 13,5 → 14
    expect(presupuesto.controles.every((c) => c.cuadra)).toBe(true);
  });
});
