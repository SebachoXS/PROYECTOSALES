import { describe, expect, it } from "vitest";
import { esquemaEmpresa, normalizarNombre, validarEmpresa } from "@/lib/validaciones/empresa";

describe("normalizarNombre", () => {
  it("ignora mayúsculas y espacios sobrantes", () => {
    expect(normalizarNombre("Calzados Andinos")).toBe("calzados andinos");
    expect(normalizarNombre("  calzados   andinos ")).toBe("calzados andinos");
  });

  it("distingue nombres diferentes", () => {
    expect(normalizarNombre("Calzados Andinos")).not.toBe(normalizarNombre("Calzados Andinos 2"));
  });
});

describe("validarEmpresa", () => {
  it("acepta datos válidos y quita los espacios de los extremos", () => {
    expect(validarEmpresa({ nombre: " Calzados Andinos ", unidadMedida: " pares " })).toEqual({
      ok: true,
      datos: { nombre: "Calzados Andinos", unidadMedida: "pares" },
    });
  });

  it.each(["", "   "])("rechaza nombre y unidad vacíos (%j)", (vacio) => {
    expect(validarEmpresa({ nombre: vacio, unidadMedida: vacio })).toEqual({
      ok: false,
      errores: {
        nombre: "El nombre de la empresa es obligatorio.",
        unidadMedida: "La unidad de medida es obligatoria.",
      },
    });
  });
});

describe("esquemaEmpresa", () => {
  it.each([
    [1, false],
    [2, true],
    [100, true],
    [101, false],
  ])("nombre de %i caracteres: válido = %s", (largo, valido) => {
    const datos = { nombre: "a".repeat(largo), unidadMedida: "pares" };
    expect(esquemaEmpresa.safeParse(datos).success).toBe(valido);
  });

  it.each([
    [1, true],
    [30, true],
    [31, false],
  ])("unidad de %i caracteres: válida = %s", (largo, valido) => {
    const datos = { nombre: "Calzados Andinos", unidadMedida: "u".repeat(largo) };
    expect(esquemaEmpresa.safeParse(datos).success).toBe(valido);
  });
});
