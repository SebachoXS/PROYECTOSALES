import { describe, expect, it } from "vitest";
import { etiquetasProyectadas } from "@/lib/calculo/etiquetas";

describe("etiquetasProyectadas", () => {
  it("continúa los meses como el Excel (Junio, Julio, Agosto)", () => {
    expect(etiquetasProyectadas(["Enero", "Febrero", "Marzo", "Abril", "Mayo"], 3)).toEqual([
      "Junio",
      "Julio",
      "Agosto",
    ]);
  });

  it("pasa de diciembre a enero y acepta abreviaturas y minúsculas", () => {
    expect(etiquetasProyectadas(["nov", "dic"], 2)).toEqual(["Enero", "Febrero"]);
    expect(etiquetasProyectadas(["agosto", "setiembre"], 1)).toEqual(["Octubre"]);
  });

  it("usa «Período X» si las etiquetas no son meses o faltan", () => {
    expect(etiquetasProyectadas(["T1", "T2", "T3"], 2)).toEqual(["Período 4", "Período 5"]);
    expect(etiquetasProyectadas([null, null], 1)).toEqual(["Período 3"]);
  });
});
