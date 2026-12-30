import { describe, expect, it } from "vitest";
import { openApiDocument } from "@/lib/api/openapi";

describe("documentación OpenAPI", () => {
  it("declara los seis endpoints de consulta y autenticación", () => {
    expect(Object.keys(openApiDocument.paths)).toHaveLength(6);
    expect(openApiDocument.paths["/auth/login"]).toBeDefined();
    expect(openApiDocument.paths["/empresas"]).toBeDefined();
    expect(openApiDocument.paths["/empresas/{id}/escenarios"]).toBeDefined();
    expect(openApiDocument.paths["/escenarios/{id}/proyeccion"]).toBeDefined();
    expect(openApiDocument.paths["/escenarios/{id}/presupuesto"]).toBeDefined();
    expect(openApiDocument.paths["/escenarios/{id}/resumen"]).toBeDefined();
  });

  it("protege todos los GET con bearerAuth", () => {
    const getEndpoints = Object.values(openApiDocument.paths).filter(
      (ruta) => "get" in ruta,
    );

    expect(getEndpoints).toHaveLength(5);
    expect(openApiDocument.security).toEqual([{ bearerAuth: [] }]);
  });

  it("incluye el ejemplo del resumen del caso 1", () => {
    const respuesta = openApiDocument.paths["/escenarios/{id}/resumen"].get
      .responses["200"].content["application/json"].example;

    expect(respuesta.totalVentas).toBe("152262.00");
  });
});
