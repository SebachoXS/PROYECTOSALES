import { z } from "zod";
import { verificarCredenciales } from "@/lib/auth/contrasena";
import { firmarToken, obtenerDuracionSesionSegundos } from "@/lib/auth/token";
import { respuestaError } from "@/lib/api/respuestas";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const esquemaLogin = z.object({
  correo: z.string().trim().toLowerCase().email("El correo no es válido."),
  contrasena: z.string().min(1, "La contraseña es obligatoria."),
});

export async function POST(request: Request) {
  let cuerpo: unknown;

  try {
    cuerpo = await request.json();
  } catch {
    return respuestaError(400, "DATOS_INVALIDOS", "El cuerpo debe ser JSON.");
  }

  const resultado = esquemaLogin.safeParse(cuerpo);

  if (!resultado.success) {
    return respuestaError(
      400,
      "DATOS_INVALIDOS",
      "Los datos de inicio de sesión no son válidos.",
      resultado.error.issues.map((problema) => problema.message),
    );
  }

  const correo = resultado.data.correo;
  const usuario = await prisma.usuario.findUnique({
    where: { email: correo },
  });

  const contrasenaValida = await verificarCredenciales(
    resultado.data.contrasena,
    usuario?.passwordHash ?? null,
  );

  if (!usuario || !contrasenaValida) {
    return respuestaError(
      401,
      "CREDENCIALES",
      "Correo o contraseña incorrectos",
    );
  }

  const token = await firmarToken({ id: usuario.id });

  return Response.json({
    token,
    tipo: "Bearer",
    expiraEn: obtenerDuracionSesionSegundos(),
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.email,
      rol: usuario.rol,
    },
  });
}
