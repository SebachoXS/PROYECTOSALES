import { describe, expect, it } from "vitest";
import { filtroBitacora, filtroEmpresas, puedeVerEmpresa, type UsuarioSesion } from "@/lib/auth/acceso";
import { hashContrasena, verificarContrasena } from "@/lib/auth/contrasena";

const admin: UsuarioSesion = {
  id: "usr-admin",
  nombre: "Administrador",
  correo: "admin@proyecsales.test",
  rol: "ADMINISTRADOR",
  empresaIds: [],
};

const analista: UsuarioSesion = {
  id: "usr-analista",
  nombre: "Analista",
  correo: "analista@proyecsales.test",
  rol: "ANALISTA",
  empresaIds: ["emp-andinos", "emp-trimestral"],
};

const gerente: UsuarioSesion = {
  id: "usr-gerente",
  nombre: "Gerente",
  correo: "gerente@proyecsales.test",
  rol: "GERENTE",
  empresaIds: ["emp-andinos"],
};

describe("acceso por rol y empresas asignadas", () => {
  it("el administrador puede ver cualquier empresa y su filtro es vacío", () => {
    expect(puedeVerEmpresa(admin, "emp-andinos")).toBe(true);
    expect(puedeVerEmpresa(admin, "emp-cualquiera")).toBe(true);
    expect(filtroEmpresas(admin)).toEqual({});
  });

  it("el gerente ve solo sus empresas asignadas", () => {
    expect(puedeVerEmpresa(gerente, "emp-andinos")).toBe(true);
    expect(puedeVerEmpresa(gerente, "emp-trimestral")).toBe(false);
    expect(filtroEmpresas(gerente)).toEqual({ id: { in: ["emp-andinos"] } });
  });

  it("el analista ve solo sus empresas asignadas", () => {
    expect(puedeVerEmpresa(analista, "emp-andinos")).toBe(true);
    expect(puedeVerEmpresa(analista, "emp-trimestral")).toBe(true);
    expect(puedeVerEmpresa(analista, "emp-ajena")).toBe(false);
    expect(filtroEmpresas(analista)).toEqual({ id: { in: ["emp-andinos", "emp-trimestral"] } });
  });

  it("un gerente sin empresas asignadas no puede ver ninguna", () => {
    const sinEmpresas: UsuarioSesion = { ...gerente, empresaIds: [] };
    expect(puedeVerEmpresa(sinEmpresas, "emp-andinos")).toBe(false);
    expect(filtroEmpresas(sinEmpresas)).toEqual({ id: { in: [] } });
  });

  it("la bitácora se limita a las empresas asignadas, salvo para el administrador", () => {
    expect(filtroBitacora(admin)).toEqual({});
    expect(filtroBitacora(gerente)).toEqual({ empresaId: { in: ["emp-andinos"] } });
    expect(filtroBitacora({ ...analista, empresaIds: [] })).toEqual({ empresaId: { in: [] } });
  });
});

describe("hash y verificación de contraseñas", () => {
  it("genera un hash bcrypt distinto del texto y verifica correctamente", async () => {
    const clave = "ClaveSegura2026*";
    const hash = await hashContrasena(clave);

    expect(hash).not.toBe(clave);
    expect(hash).toMatch(/^\$2[aby]\$10\$/);
    await expect(verificarContrasena(clave, hash)).resolves.toBe(true);
  });

  it("rechaza una contraseña incorrecta", async () => {
    const hash = await hashContrasena("ClaveSegura2026*");

    await expect(verificarContrasena("OtraClave2026*", hash)).resolves.toBe(false);
  });
});
