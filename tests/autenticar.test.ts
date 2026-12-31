import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { autenticar } from "@/lib/api/autenticar";

const buscarUsuario = vi.hoisted(() => vi.fn());

vi.mock("@/lib/prisma", () => ({
  prisma: {
    usuario: {
      findUnique: buscarUsuario,
    },
  },
}));

const secreto = "clave-secreta-de-pruebas-con-32-caracteres";

async function crearToken(expiracion: number | string = "1h") {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("usuario-1")
    .setExpirationTime(expiracion)
    .sign(new TextEncoder().encode(secreto));
}

beforeEach(() => {
  buscarUsuario.mockReset();
  process.env.JWT_SECRET = secreto;
});

describe("autenticar", () => {
  it("rechaza una solicitud sin cabecera", async () => {
    const resultado = await autenticar(new Request("http://localhost"));

    expect("respuesta" in resultado).toBe(true);
    if ("respuesta" in resultado) {
      expect(resultado.respuesta.status).toBe(401);
      await expect(resultado.respuesta.json()).resolves.toMatchObject({
        error: {
          codigo: "NO_AUTENTICADO",
          mensaje: "Token requerido",
        },
      });
    }
  });

  it("rechaza esquemas distintos de Bearer", async () => {
    const resultado = await autenticar(
      new Request("http://localhost", {
        headers: { authorization: "Basic abc" },
      }),
    );

    expect("respuesta" in resultado).toBe(true);
  });

  it("informa cuando el token está vencido", async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usuario-1")
      .setIssuedAt(Math.floor(Date.now() / 1000) - 10)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 1)
      .sign(new TextEncoder().encode(secreto));

    const resultado = await autenticar(
      new Request("http://localhost", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );

    expect("respuesta" in resultado).toBe(true);
    if ("respuesta" in resultado) {
      expect(resultado.respuesta.status).toBe(401);
      await expect(resultado.respuesta.json()).resolves.toMatchObject({
        error: {
          codigo: "TOKEN_EXPIRADO",
          mensaje: "Token expirado",
        },
      });
    }
  });

  it("rechaza un usuario eliminado", async () => {
    buscarUsuario.mockResolvedValue(null);
    const token = await crearToken();

    const resultado = await autenticar(
      new Request("http://localhost", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );

    expect("respuesta" in resultado).toBe(true);
  });

  it("devuelve el usuario con sus empresas actuales", async () => {
    buscarUsuario.mockResolvedValue({
      id: "usuario-1",
      nombre: "Justin",
      email: "justin@example.com",
      rol: "GERENTE",
      empresas: [{ empresaId: "empresa-1" }],
    });
    const token = await crearToken();

    const resultado = await autenticar(
      new Request("http://localhost", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );

    expect(resultado).toEqual({
      usuario: {
        id: "usuario-1",
        nombre: "Justin",
        correo: "justin@example.com",
        rol: "GERENTE",
        empresaIds: ["empresa-1"],
      },
    });
  });
});
