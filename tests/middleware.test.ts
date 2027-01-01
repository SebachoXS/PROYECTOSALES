import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { crearUrlLogin } from "@/middleware";

const renderExternalUrlAnterior = process.env.RENDER_EXTERNAL_URL;

afterEach(() => {
  if (renderExternalUrlAnterior === undefined) {
    delete process.env.RENDER_EXTERNAL_URL;
  } else {
    process.env.RENDER_EXTERNAL_URL = renderExternalUrlAnterior;
  }
});

describe("crearUrlLogin", () => {
  it("usa la URL pública configurada detrás del proxy", () => {
    process.env.RENDER_EXTERNAL_URL = "https://proyecsales.onrender.com";
    const request = new NextRequest("http://localhost:10000/empresas");

    expect(crearUrlLogin(request).toString()).toBe(
      "https://proyecsales.onrender.com/login",
    );
  });

  it("usa la URL de la solicitud cuando no hay URL pública", () => {
    delete process.env.RENDER_EXTERNAL_URL;
    const request = new NextRequest("http://localhost:3000/empresas");

    expect(crearUrlLogin(request).toString()).toBe("http://localhost:3000/login");
  });
});
