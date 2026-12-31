import bcrypt from "bcryptjs";

const COSTO_BCRYPT = 10;

/** Genera el hash bcrypt de una contraseña con costo 10. */
export function hashContrasena(contrasena: string): Promise<string> {
  return bcrypt.hash(contrasena, COSTO_BCRYPT);
}

/** Verifica si una contraseña en texto plano coincide con su hash bcrypt. */
export function verificarContrasena(contrasena: string, hash: string): Promise<boolean> {
  return bcrypt.compare(contrasena, hash);
}

/**
 * Hash de una contraseña aleatoria que nadie conoce. Cuando el correo no
 * existe se compara contra este hash, para que la respuesta tarde lo mismo que
 * con un correo registrado y no revele qué correos existen.
 */
const HASH_FICTICIO = "$2b$10$6uWhpv0oD877Yzs.gemLxOnV.3ZmQ5zxMIUBk7AZCepPqyzf.6/Uu";

/** Verifica la contraseña; si el usuario no existe (hash null) igual hace la comparación y responde false. */
export async function verificarCredenciales(contrasena: string, hash: string | null): Promise<boolean> {
  const coincide = await bcrypt.compare(contrasena, hash ?? HASH_FICTICIO);
  return hash !== null && coincide;
}
