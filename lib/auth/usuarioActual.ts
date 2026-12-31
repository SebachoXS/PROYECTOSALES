import { verificarToken } from "@/lib/auth/token";

/** Nombre de la cookie de sesión (igual a COOKIE_SESION de lib/auth/sesion.ts). */
const COOKIE_SESION = "sesion";

/**
 * Id del usuario con sesión iniciada en la petición actual, o null.
 * Nunca redirige ni lanza errores: fuera de una petición (seed, pruebas o
 * scripts) no hay cookies y devuelve null. Lo usa la bitácora para anotar
 * quién hizo cada cambio sin que cada acción tenga que pasarlo.
 */
export async function idUsuarioActual(): Promise<string | null> {
  try {
    // Import dinámico: el seed también usa la bitácora y corre fuera de Next.js.
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get(COOKIE_SESION)?.value;
    if (!token) return null;
    const resultado = await verificarToken(token);
    return resultado.valido ? resultado.id : null;
  } catch {
    return null;
  }
}
