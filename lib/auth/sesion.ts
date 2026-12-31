import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UsuarioSesion } from "@/lib/auth/acceso";
import { puedeVerEmpresa } from "@/lib/auth/acceso";
import { verificarToken } from "@/lib/auth/token";
import { prisma } from "@/lib/prisma";

export const COOKIE_SESION = "sesion";

export async function exigirSesion(): Promise<UsuarioSesion> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_SESION)?.value;

  if (!token) {
    redirect("/login");
  }

  const resultado = await verificarToken(token);

  if (!resultado.valido) {
    redirect("/login");
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: resultado.id },
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      empresas: {
        select: { empresaId: true },
      },
    },
  });

  if (!usuario) {
    redirect("/login");
  }

  return {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.email,
    rol: usuario.rol as UsuarioSesion["rol"],
    empresaIds: usuario.empresas.map((asignacion) => asignacion.empresaId),
  };
}

export async function exigirAdministrador(): Promise<UsuarioSesion> {
  const usuario = await exigirSesion();

  if (usuario.rol !== "ADMINISTRADOR") {
    throw new Error("Solo un administrador puede realizar esta acción.");
  }

  return usuario;
}

export async function exigirAccesoEmpresa(
  empresaId: string,
): Promise<UsuarioSesion> {
  const usuario = await exigirSesion();

  if (!puedeVerEmpresa(usuario, empresaId)) {
    throw new Error("No tiene acceso a esta empresa.");
  }

  return usuario;
}
