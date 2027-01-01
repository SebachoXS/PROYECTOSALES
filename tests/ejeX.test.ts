import { describe, expect, it } from "vitest";
import { marcasEjeX } from "@/app/escenarios/[id]/resultados/ejeX";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto"];

describe("marcasEjeX (PA-09.1)", () => {
  it("muestra las etiquetas cuando caben", () => {
    expect(marcasEjeX(MESES, 84).map((m) => m.texto)).toEqual(MESES);
  });

  it("muestra los números cuando alguna etiqueta no cabe", () => {
    expect(marcasEjeX(MESES, 34).map((m) => m.texto)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
  });

  it.each([672, 230])("no superpone 24 históricos y 12 proyectados en %i px", (ancho) => {
    const etiquetas = Array.from({ length: 36 }, (_, i) => MESES[i % 8]);
    const paso = ancho / 36;
    const marcas = marcasEjeX(etiquetas, paso);
    expect(marcas[0]).toEqual({ x: 1, texto: "1" });
    for (let i = 1; i < marcas.length; i++) {
      expect((marcas[i].x - marcas[i - 1].x) * paso).toBeGreaterThan(2 * 7);
    }
  });
});
