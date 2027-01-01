import { afterEach, describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import {
  firmarToken,
  obtenerDuracionSesionSegundos,
  verificarToken,
} from "@/lib/auth/token";

const secretoValido = "clave-secreta-de-pruebas-con-32-caracteres";
const secretoAnterior = process.env.JWT_SECRET;
const expiracionAnterior = process.env.JWT_EXPIRES_IN;

afterEach(() => {
  if (secretoAnterior === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = secretoAnterior;
  }

  if (expiracionAnterior === undefined) {
    delete process.env.JWT_EXPIRES_IN;
  } else {
    process.env.JWT_EXPIRES_IN = expiracionAnterior;
  }
});

describe("token JWT", () => {
  it("convierte la duración configurada a segundos", () => {
    process.env.JWT_EXPIRES_IN = "8h";
    expect(obtenerDuracionSesionSegundos()).toBe(28800);

    process.env.JWT_EXPIRES_IN = "5s";
    expect(obtenerDuracionSesionSegundos()).toBe(5);
  });

  it("firma y verifica un token", async () => {
    process.env.JWT_SECRET = secretoValido;
    const token = await firmarToken({ id: "usuario-1" });

    await expect(verificarToken(token)).resolves.toEqual({
      valido: true,
      id: "usuario-1",
    });
  });

  it("detecta tokens vencidos", async () => {
    process.env.JWT_SECRET = secretoValido;
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usuario-1")
      .setIssuedAt(Math.floor(Date.now() / 1000) - 10)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 1)
      .sign(new TextEncoder().encode(secretoValido));

    await expect(verificarToken(token)).resolves.toEqual({
      valido: false,
      motivo: "EXPIRADO",
    });
  });

  it("rechaza tokens alterados", async () => {
    process.env.JWT_SECRET = secretoValido;
    const token = await firmarToken({ id: "usuario-1" });
    // Se cambia un carácter del medio de la firma: el último solo guarda 2 bits
    // útiles y a veces el cambio no altera la firma (la prueba fallaba al azar).
    const i = token.length - 10;
    const alterado = `${token.slice(0, i)}${token[i] === "a" ? "b" : "a"}${token.slice(i + 1)}`;

    await expect(verificarToken(alterado)).resolves.toEqual({
      valido: false,
      motivo: "INVALIDO",
    });
  });

  it("rechaza tokens firmados con otra clave", async () => {
    process.env.JWT_SECRET = secretoValido;
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usuario-1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("otra-clave-secreta-con-32-caracteres"));

    await expect(verificarToken(token)).resolves.toEqual({
      valido: false,
      motivo: "INVALIDO",
    });
  });

  it("rechaza un secreto corto", async () => {
    process.env.JWT_SECRET = "corta";

    await expect(firmarToken({ id: "usuario-1" })).rejects.toThrow(
      "JWT_SECRET",
    );
  });
});
