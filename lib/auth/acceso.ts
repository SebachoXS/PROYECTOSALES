import type { Prisma } from "@prisma/client";
import type { Rol } from "@/lib/constantes";

// Supuesto: los ids de este repositorio son cuid (string) y la columna email en
// Prisma se expone como `correo` para mantener el contrato de la API (C.5).
export type UsuarioSesion = {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  empresaIds: string[];
};

/** Indica si el usuario puede acceder a la empresa indicada. */
export function puedeVerEmpresa(usuario: UsuarioSesion, empresaId: string): boolean {
  if (usuario.rol === "ADMINISTRADOR") {
    return true;
  }
  return usuario.empresaIds.includes(empresaId);
}

/** Devuelve el filtro `where` de Prisma para listar las empresas visibles al usuario. */
export function filtroEmpresas(usuario: UsuarioSesion): Prisma.EmpresaWhereInput {
  if (usuario.rol === "ADMINISTRADOR") {
    return {};
  }
  return { id: { in: usuario.empresaIds } };
}

/**
 * Filtro `where` de la bitácora: solo los registros de las empresas visibles.
 * Los registros sin empresa y los de empresas eliminadas (su asignación se
 * borra con ellas) quedan solo para el administrador.
 */
export function filtroBitacora(usuario: UsuarioSesion): Prisma.BitacoraWhereInput {
  if (usuario.rol === "ADMINISTRADOR") {
    return {};
  }
  return { empresaId: { in: usuario.empresaIds } };
}
