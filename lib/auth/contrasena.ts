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
