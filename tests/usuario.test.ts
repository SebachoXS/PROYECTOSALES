import { describe, expect, it } from "vitest";
import { hashContrasena, verificarContrasena } from "@/lib/auth/contrasena";
import {
  bytesUtf8,
  esquemaCrearUsuario,
  validarCrearUsuario,
  validarEditarUsuario,
} from "@/lib/validaciones/usuario";

describe("bytesUtf8", () => {
  it("mide correctamente caracteres ASCII y multibyte UTF-8", () => {
    expect(bytesUtf8("abcdefgh")).toBe(8);
    expect(bytesUtf8("áéíó")).toBe(8);
    expect(bytesUtf8("😀😀")).toBe(8);
    expect(bytesUtf8("a".repeat(72))).toBe(72);
    expect(bytesUtf8("a".repeat(73))).toBe(73);
  });
});

describe("validarCrearUsuario (PA-01.1 y PA-01.3)", () => {
  it("acepta un administrador sin empresas y normaliza el correo a minúsculas", () => {
    const resultado = validarCrearUsuario({
      nombre: "  Ana Pérez  ",
      correo: "  ADMIN@ProyecSales.TEST ",
      rol: "ADMINISTRADOR",
      contrasena: "Password2026*",
      empresaIds: [],
    });

    expect(resultado).toEqual({
      ok: true,
      datos: {
        nombre: "Ana Pérez",
        correo: "admin@proyecsales.test",
        rol: "ADMINISTRADOR",
        contrasena: "Password2026*",
        empresaIds: [],
      },
    });
  });

  it("acepta analista y gerente con al menos una empresa y elimina ids duplicados", () => {
    const resultado = validarCrearUsuario({
      nombre: "Luis Mora",
      correo: "luis@proyecsales.test",
      rol: "GERENTE",
      contrasena: "Password2026*",
      empresaIds: ["emp-1", "emp-1", "emp-2"],
    });

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.datos.empresaIds).toEqual(["emp-1", "emp-2"]);
    }
  });

  it.each(["ANALISTA", "GERENTE"] as const)(
    "rechaza %s sin empresas asignadas",
    (rol) => {
      const resultado = validarCrearUsuario({
        nombre: "Usuario Prueba",
        correo: "prueba@proyecsales.test",
        rol,
        contrasena: "Password2026*",
        empresaIds: [],
      });

      expect(resultado.ok).toBe(false);
      if (!resultado.ok) {
        expect(resultado.errores.empresaIds).toBeDefined();
      }
    },
  );

  it("rechaza nombre vacío, correo inválido y rol fuera del catálogo", () => {
    const resultado = validarCrearUsuario({
      nombre: "   ",
      correo: "no-es-correo",
      rol: "INVITADO",
      contrasena: "Password2026*",
      empresaIds: ["emp-1"],
    });

    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(resultado.errores.nombre).toBeDefined();
      expect(resultado.errores.correo).toBeDefined();
      expect(resultado.errores.rol).toBeDefined();
    }
  });

  it("valida la contraseña por bytes UTF-8 (8 a 72 bytes para bcrypt)", () => {
    const base = {
      nombre: "Usuario",
      correo: "u@proyecsales.test",
      rol: "ADMINISTRADOR" as const,
      empresaIds: [] as string[],
    };

    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "a".repeat(7) }).success).toBe(false);
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "a".repeat(8) }).success).toBe(true);
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "a".repeat(72) }).success).toBe(true);
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "a".repeat(73) }).success).toBe(false);

    // 4 caracteres de 2 bytes = 8 bytes válidos.
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "áéíó" }).success).toBe(true);
    // 37 caracteres de 2 bytes = 74 bytes (> 72): debe rechazarse aunque tenga 37 caracteres.
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "á".repeat(37) }).success).toBe(false);
    // 19 emojis de 4 bytes = 76 bytes (> 72): debe rechazarse.
    expect(esquemaCrearUsuario.safeParse({ ...base, contrasena: "😀".repeat(19) }).success).toBe(false);
  });

  it("el hash generado a partir de una contraseña validada no coincide con texto plano", async () => {
    const resultado = validarCrearUsuario({
      nombre: "Gerente",
      correo: "gerente@proyecsales.test",
      rol: "GERENTE",
      contrasena: "ClaveValida2026*",
      empresaIds: ["emp-andinos"],
    });
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;

    const hash = await hashContrasena(resultado.datos.contrasena);
    expect(hash).not.toBe(resultado.datos.contrasena);
    await expect(verificarContrasena(resultado.datos.contrasena, hash)).resolves.toBe(true);
    await expect(verificarContrasena("OtraClave", hash)).resolves.toBe(false);
  });
});

describe("validarEditarUsuario", () => {
  it("permite omitir o dejar vacía la contraseña para conservar la actual", () => {
    const sinClave = validarEditarUsuario({
      nombre: "Ana Pérez",
      correo: "ana@proyecsales.test",
      rol: "ANALISTA",
      empresaIds: ["emp-1"],
      contrasena: "",
    });
    expect(sinClave.ok).toBe(true);
    if (sinClave.ok) {
      expect(sinClave.datos.contrasena).toBeUndefined();
    }
  });

  it("valida la nueva contraseña cuando se escribe", () => {
    const corta = validarEditarUsuario({
      nombre: "Ana Pérez",
      correo: "ana@proyecsales.test",
      rol: "ANALISTA",
      empresaIds: ["emp-1"],
      contrasena: "corta",
    });
    expect(corta.ok).toBe(false);
    if (!corta.ok) {
      expect(corta.errores.contrasena).toBeDefined();
    }

    const larga = validarEditarUsuario({
      nombre: "Ana Pérez",
      correo: "ana@proyecsales.test",
      rol: "ANALISTA",
      empresaIds: ["emp-1"],
      contrasena: "á".repeat(37),
    });
    expect(larga.ok).toBe(false);
    if (!larga.ok) {
      expect(larga.errores.contrasena).toBeDefined();
    }
  });
});
