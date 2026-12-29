import { describe, expect, it } from "vitest";
import { nombreCopia, validarEscenario } from "@/lib/validaciones/escenario";

const base = { nombre: "Base", tipoPeriodo: "MENSUAL" };

describe("validarEscenario – horizonte", () => {
  it("rechaza 0 y 13", () => {
    expect(validarEscenario({ ...base, horizonte: "0" }).ok).toBe(false);
    expect(validarEscenario({ ...base, horizonte: "13" }).ok).toBe(false);
  });

  it("acepta 1 y 12", () => {
    expect(validarEscenario({ ...base, horizonte: "1" })).toMatchObject({ ok: true, datos: { horizonte: 1 } });
    expect(validarEscenario({ ...base, horizonte: "12" })).toMatchObject({ ok: true, datos: { horizonte: 12 } });
  });

  it("usa 3 por defecto si viene vacío y rechaza decimales", () => {
    expect(validarEscenario({ ...base, horizonte: "" })).toMatchObject({ ok: true, datos: { horizonte: 3 } });
    expect(validarEscenario({ ...base, horizonte: "2.5" }).ok).toBe(false);
  });
});

describe("validarEscenario – nombre y tipo de período", () => {
  it("rechaza nombre vacío", () => {
    const r = validarEscenario({ nombre: "  ", tipoPeriodo: "MENSUAL", horizonte: "3" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.nombre).toBeDefined();
  });

  it("rechaza un tipo de período desconocido", () => {
    const r = validarEscenario({ nombre: "Base", tipoPeriodo: "DIARIO", horizonte: "3" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.tipoPeriodo).toBeDefined();
  });
});

describe("nombreCopia", () => {
  it("sin copias previas → «(copia)»", () => {
    expect(nombreCopia("Base", ["Base"])).toBe("Base (copia)");
  });

  it("con copias previas → «(copia 2)», «(copia 3)»", () => {
    expect(nombreCopia("Base", ["Base", "Base (copia)"])).toBe("Base (copia 2)");
    expect(nombreCopia("Base", ["Base", "base (COPIA)", "Base (copia 2)"])).toBe("Base (copia 3)");
  });
});
