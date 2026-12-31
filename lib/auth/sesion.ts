import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { UsuarioSesion } from "@/lib/auth/acceso";
import { puedeVerEmpresa } from "@/lib/auth/acceso";
import { verificarToken } from "@/lib/auth/token";
import { prisma } from "@/lib/prisma";

export const COOKIE_SESION = "sesion";

/** Página que explica por qué se negó el acceso, en lugar del error general (500). */
export const RUTA_SIN_ACCESO = "/sin-acceso";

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

  // El gerente solo consulta por la API. Su token también es válido como
  // cookie, así que se rechaza aquí y no solo en el formulario de login.
  if (usuario.rol === "GERENTE") {
    redirect("/login?error=gerente");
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
    redirect(RUTA_SIN_ACCESO);
  }

  return usuario;
}

export async function exigirAccesoEmpresa(
  empresaId: string,
): Promise<UsuarioSesion> {
  const usuario = await exigirSesion();

  if (!puedeVerEmpresa(usuario, empresaId)) {
    redirect(RUTA_SIN_ACCESO);
  }

  return usuario;
}

/**
 * Para las páginas de un escenario: exige sesión y acceso a la empresa dueña
 * del escenario. Si el escenario no existe responde 404, igual que la página.
 * Se llama en cada página (no en un layout), porque al navegar Next.js puede
 * no volver a ejecutar el layout.
 */
export async function exigirAccesoEscenario(escenarioId: string): Promise<UsuarioSesion> {
  const escenario = await prisma.escenario.findUnique({
    where: { id: escenarioId },
    select: { empresaId: true },
  });
  if (!escenario) notFound();
  return exigirAccesoEmpresa(escenario.empresaId);
}
