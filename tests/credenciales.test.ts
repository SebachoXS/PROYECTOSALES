import { describe, expect, it } from "vitest";
import { hashContrasena, verificarCredenciales } from "@/lib/auth/contrasena";

describe("verificarCredenciales", () => {
  it("acepta la contraseña correcta", async () => {
    const hash = await hashContrasena("Clave-Segura-1");
    await expect(verificarCredenciales("Clave-Segura-1", hash)).resolves.toBe(true);
  });

  it("rechaza una contraseña incorrecta", async () => {
    const hash = await hashContrasena("Clave-Segura-1");
    await expect(verificarCredenciales("otra-clave", hash)).resolves.toBe(false);
  });

  it("rechaza cuando el usuario no existe, aunque igual compara contra un hash", async () => {
    await expect(verificarCredenciales("cualquier-clave", null)).resolves.toBe(false);
    await expect(verificarCredenciales("", null)).resolves.toBe(false);
  });
});
