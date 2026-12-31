"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashContrasena } from "@/lib/auth/contrasena";
import { exigirAdministrador } from "@/lib/auth/sesion";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { prisma } from "@/lib/prisma";
import {
  NOMBRES_ROL,
  validarCrearUsuario,
  validarEditarUsuario,
  type ErroresCamposUsuario,
  type ValoresFormularioUsuario,
} from "@/lib/validaciones/usuario";

export type ErroresUsuario = ErroresCamposUsuario & { general?: string };

export type EstadoFormularioUsuario = {
  ok: boolean;
  errores: ErroresUsuario;
  /** Nunca incluye la contraseña ni su hash. */
  valores?: ValoresFormularioUsuario;
  mensaje?: string;
};

const ERROR_CORREO_DUPLICADO = "Ya existe un usuario con ese correo";

function leerFormulario(formData: FormData): {
  valores: ValoresFormularioUsuario;
  contrasena: string;
} {
  return {
    valores: {
      nombre: String(formData.get("nombre") ?? ""),
      correo: String(formData.get("correo") ?? ""),
      rol: String(formData.get("rol") ?? ""),
      empresaIds: formData.getAll("empresaIds").map((v) => String(v)),
    },
    contrasena: String(formData.get("contrasena") ?? ""),
  };
}

function esErrorUnicidad(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

async function verificarEmpresasExisten(
  tx: Prisma.TransactionClient,
  empresaIds: string[],
): Promise<boolean> {
  if (empresaIds.length === 0) return true;
  const encontradas = await tx.empresa.count({
    where: { id: { in: empresaIds } },
  });
  return encontradas === empresaIds.length;
}

export async function crearUsuario(
  _estadoAnterior: EstadoFormularioUsuario,
  formData: FormData,
): Promise<EstadoFormularioUsuario> {
  await exigirAdministrador();
  const { valores, contrasena } = leerFormulario(formData);
  const validacion = validarCrearUsuario({ ...valores, contrasena });
  if (!validacion.ok) {
    return { ok: false, errores: validacion.errores, valores };
  }

  const { nombre, correo, rol, empresaIds } = validacion.datos;
  const asignaciones = rol === "ADMINISTRADOR" ? [] : empresaIds;
  const passwordHash = await hashContrasena(validacion.datos.contrasena);

  try {
    const error = await prisma.$transaction(async (tx): Promise<ErroresUsuario | null> => {
      const existente = await tx.usuario.findUnique({
        where: { email: correo },
        select: { id: true },
      });
      if (existente) return { correo: ERROR_CORREO_DUPLICADO };

      if (!(await verificarEmpresasExisten(tx, asignaciones))) {
        return { empresaIds: "Alguna de las empresas seleccionadas no existe." };
      }

      const creado = await tx.usuario.create({
        data: {
          nombre,
          email: correo,
          rol,
          passwordHash,
        },
        select: { id: true },
      });

      if (asignaciones.length > 0) {
        await tx.usuarioEmpresa.createMany({
          data: asignaciones.map((empresaId) => ({
            usuarioId: creado.id,
            empresaId,
          })),
        });
      }
      // Nunca se anota la contraseña ni su hash.
      await registrarBitacora(tx, {
        accion: "CREAR",
        entidad: "USUARIO",
        entidadId: creado.id,
        descripcion: `Usuario «${nombre}» (${NOMBRES_ROL[rol]}) registrado.`,
        datos: { nombre, correo, rol, empresaIds: asignaciones },
      });
      return null;
    });

    if (error) {
      return { ok: false, errores: error, valores };
    }
  } catch (error) {
    if (esErrorUnicidad(error)) {
      return {
        ok: false,
        errores: { correo: ERROR_CORREO_DUPLICADO },
        valores,
      };
    }
    return {
      ok: false,
      errores: { general: "No se pudo crear el usuario. Inténtelo de nuevo." },
      valores,
    };
  }

  revalidatePath("/usuarios");
  return {
    ok: true,
    errores: {},
    mensaje: `Usuario «${nombre}» registrado.`,
  };
}

export async function editarUsuario(
  usuarioId: string,
  _estadoAnterior: EstadoFormularioUsuario,
  formData: FormData,
): Promise<EstadoFormularioUsuario> {
  await exigirAdministrador();
  const { valores, contrasena } = leerFormulario(formData);
  const validacion = validarEditarUsuario({ ...valores, contrasena });
  if (!validacion.ok) {
    return { ok: false, errores: validacion.errores, valores };
  }

  const { nombre, correo, rol, empresaIds } = validacion.datos;
  const asignaciones = rol === "ADMINISTRADOR" ? [] : empresaIds;
  const passwordHash = validacion.datos.contrasena
    ? await hashContrasena(validacion.datos.contrasena)
    : undefined;

  try {
    const error = await prisma.$transaction(async (tx): Promise<ErroresUsuario | null> => {
      // Bloquea los registros de administradores para evitar degradar al último en paralelo.
      await tx.$queryRaw`SELECT id FROM "usuario" WHERE "rol" = 'ADMINISTRADOR' FOR UPDATE`;

      const actual = await tx.usuario.findUnique({
        where: { id: usuarioId },
        select: {
          id: true,
          nombre: true,
          email: true,
          rol: true,
          empresas: { select: { empresaId: true } },
        },
      });
      if (!actual) {
        return { general: "El usuario no existe." };
      }

      if (actual.rol === "ADMINISTRADOR" && rol !== "ADMINISTRADOR") {
        const totalAdmins = await tx.usuario.count({
          where: { rol: "ADMINISTRADOR" },
        });
        if (totalAdmins <= 1) {
          return {
            rol: "No se puede quitar el rol al último administrador.",
          };
        }
      }

      const otro = await tx.usuario.findUnique({
        where: { email: correo },
        select: { id: true },
      });
      if (otro && otro.id !== usuarioId) {
        return { correo: ERROR_CORREO_DUPLICADO };
      }

      if (!(await verificarEmpresasExisten(tx, asignaciones))) {
        return { empresaIds: "Alguna de las empresas seleccionadas no existe." };
      }

      await tx.usuario.update({
        where: { id: usuarioId },
        data: {
          nombre,
          email: correo,
          rol,
          ...(passwordHash ? { passwordHash } : {}),
        },
        select: { id: true },
      });

      await tx.usuarioEmpresa.deleteMany({ where: { usuarioId } });
      if (asignaciones.length > 0) {
        await tx.usuarioEmpresa.createMany({
          data: asignaciones.map((empresaId) => ({ usuarioId, empresaId })),
        });
      }
      // De la contraseña solo se anota si cambió, nunca su valor ni su hash.
      await registrarBitacora(tx, {
        accion: "EDITAR",
        entidad: "USUARIO",
        entidadId: usuarioId,
        descripcion: `Usuario «${nombre}» editado${passwordHash ? " (con cambio de contraseña)" : ""}.`,
        datos: {
          antes: {
            nombre: actual.nombre,
            correo: actual.email,
            rol: actual.rol,
            empresaIds: actual.empresas.map((asignacion) => asignacion.empresaId),
          },
          despues: { nombre, correo, rol, empresaIds: asignaciones },
          contrasenaCambiada: Boolean(passwordHash),
        },
      });
      return null;
    });

    if (error) {
      return { ok: false, errores: error, valores };
    }
  } catch (error) {
    if (esErrorUnicidad(error)) {
      return {
        ok: false,
        errores: { correo: ERROR_CORREO_DUPLICADO },
        valores,
      };
    }
    return {
      ok: false,
      errores: { general: "No se pudo actualizar el usuario. Inténtelo de nuevo." },
      valores,
    };
  }

  revalidatePath("/usuarios");
  revalidatePath(`/usuarios/${usuarioId}/editar`);
  redirect("/usuarios?actualizado=1");
}
