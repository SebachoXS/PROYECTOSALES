"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { verificarContrasena } from "@/lib/auth/contrasena";
import { firmarToken } from "@/lib/auth/token";
import { COOKIE_SESION } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";

const esquemaLogin = z.object({
  correo: z.string().email("El correo no es válido."),
  contrasena: z.string().min(1, "La contraseña es obligatoria."),
});

export async function iniciarSesion(formulario: FormData) {
  const datos = esquemaLogin.safeParse({
    correo: formulario.get("correo"),
    contrasena: formulario.get("contrasena"),
  });

  if (!datos.success) {
    redirect("/login?error=datos");
  }

  const correo = datos.data.correo.trim().toLowerCase();
  const usuario = await prisma.usuario.findUnique({
    where: { email: correo },
  });

  const valida =
    usuario !== null &&
    (await verificarContrasena(datos.data.contrasena, usuario.passwordHash));

  if (!usuario || !valida) {
    redirect("/login?error=credenciales");
  }

  if (usuario.rol === "GERENTE") {
    redirect("/login?error=gerente");
  }

  const token = await firmarToken({ id: usuario.id });
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
    path: "/",
  });

  redirect("/");
}

export async function cerrarSesion() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_SESION);
  redirect("/login");
}
