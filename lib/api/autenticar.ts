import type { UsuarioSesion } from "@/lib/auth/acceso";
import { puedeVerEmpresa } from "@/lib/auth/acceso";
import { verificarToken } from "@/lib/auth/token";
import { respuestaError } from "@/lib/api/respuestas";
import { prisma } from "@/lib/prisma";

export type ResultadoAutenticacion =
  | { usuario: UsuarioSesion }
  | { respuesta: Response };

export async function autenticar(
  request: Request,
): Promise<ResultadoAutenticacion> {
  const autorizacion = request.headers.get("authorization");

  if (!autorizacion) {
    return {
      respuesta: respuestaError(
        401,
        "NO_AUTENTICADO",
        "Token requerido",
      ),
    };
  }

  const coincidencia = autorizacion.match(/^Bearer ([^\s]+)$/i);

  if (!coincidencia) {
    return {
      respuesta: respuestaError(
        401,
        "NO_AUTENTICADO",
        "Token inválido",
      ),
    };
  }

  const resultado = await verificarToken(coincidencia[1]);

  if (!resultado.valido) {
    return {
      respuesta: respuestaError(
        401,
        resultado.motivo === "EXPIRADO" ? "TOKEN_EXPIRADO" : "NO_AUTENTICADO",
        resultado.motivo === "EXPIRADO" ? "Token expirado" : "Token inválido",
      ),
    };
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: resultado.id },
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      empresas: {
        select: {
          empresaId: true,
        },
      },
    },
  });

  if (!usuario) {
    return {
      respuesta: respuestaError(
        401,
        "NO_AUTENTICADO",
        "Token inválido",
      ),
    };
  }

  return {
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.email,
      rol: usuario.rol as UsuarioSesion["rol"],
      empresaIds: usuario.empresas.map((asignacion) => asignacion.empresaId),
    },
  };
}

export function exigirEmpresa(
  usuario: UsuarioSesion,
  empresaId: string,
): Response | null {
  if (puedeVerEmpresa(usuario, empresaId)) {
    return null;
  }

  return respuestaError(
    403,
    "SIN_ACCESO",
    "No tiene acceso a esta empresa",
  );
}
