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

describe("validarEscenario – coeficientes (HU-11)", () => {
  const manual = (aManual: string, bManual: string) =>
    validarEscenario({ ...base, horizonte: "3", tipoCoeficientes: "MANUALES", aManual, bManual });

  it("usa los calculados por defecto e ignora a y b", () => {
    expect(validarEscenario({ ...base, horizonte: "3" })).toMatchObject({
      ok: true,
      datos: { tipoCoeficientes: "CALCULADOS", aManual: null, bManual: null },
    });
    expect(
      validarEscenario({ ...base, horizonte: "3", tipoCoeficientes: "CALCULADOS", aManual: "x", bManual: "5" }),
    ).toMatchObject({ ok: true, datos: { aManual: null, bManual: null } });
  });

  it("acepta coma o punto, 4 decimales, 0 y negativos", () => {
    expect(manual("766", "80.1234")).toMatchObject({ ok: true, datos: { aManual: "766", bManual: "80.1234" } });
    expect(manual("0", "-20,5")).toMatchObject({ ok: true, datos: { aManual: "0", bManual: "-20.5" } });
    expect(manual("1", "−3")).toMatchObject({ ok: true, datos: { bManual: "-3" } });
  });

  it("rechaza vacíos, textos, más de 4 decimales y valores enormes", () => {
    const vacios = manual("", " ");
    expect(vacios.ok).toBe(false);
    if (!vacios.ok) {
      expect(vacios.errores.aManual).toBe("El coeficiente a es obligatorio.");
      expect(vacios.errores.bManual).toBe("El coeficiente b es obligatorio.");
    }
    expect(manual("abc", "80").ok).toBe(false);
    expect(manual("766", "80,12345").ok).toBe(false);
    expect(manual("99999999999", "80").ok).toBe(false);
  });

  it("muestra a la vez los errores de los coeficientes y del resto", () => {
    const r = validarEscenario({ nombre: "", tipoPeriodo: "MENSUAL", horizonte: "3", tipoCoeficientes: "MANUALES" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errores.nombre).toBeDefined();
      expect(r.errores.aManual).toBeDefined();
    }
  });

  it("rechaza un tipo desconocido", () => {
    expect(validarEscenario({ ...base, horizonte: "3", tipoCoeficientes: "OTRO" }).ok).toBe(false);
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
