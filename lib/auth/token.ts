import { jwtVerify, SignJWT, errors } from "jose";

export type ResultadoVerificacionToken =
  | { valido: true; id: string }
  | { valido: false; motivo: "EXPIRADO" | "INVALIDO" };

export function obtenerDuracionSesionSegundos(): number {
  const expiracion = process.env.JWT_EXPIRES_IN || "8h";
  const coincidencia = /^(\d+)\s*(s|m|h|d)$/i.exec(expiracion.trim());

  if (!coincidencia) {
    throw new Error(
      "JWT_EXPIRES_IN debe tener el formato <numero><s|m|h|d>, por ejemplo: 8h.",
    );
  }

  const multiplicadores = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
  };
  const unidad = coincidencia[2].toLowerCase() as keyof typeof multiplicadores;
  const segundos = Number(coincidencia[1]) * multiplicadores[unidad];

  if (segundos <= 0) {
    throw new Error("JWT_EXPIRES_IN debe indicar una duración mayor que cero.");
  }

  return segundos;
}

function obtenerSecreto(): Uint8Array {
  const secreto = process.env.JWT_SECRET;

  if (!secreto || secreto.length < 32) {
    throw new Error(
      "JWT_SECRET debe existir y tener al menos 32 caracteres.",
    );
  }

  return new TextEncoder().encode(secreto);
}

export async function firmarToken({ id }: { id: string }): Promise<string> {
  const secreto = obtenerSecreto();
  const expiracion = process.env.JWT_EXPIRES_IN || "8h";

  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(expiracion)
    .sign(secreto);
}

export async function verificarToken(
  token: string,
): Promise<ResultadoVerificacionToken> {
  try {
    const { payload } = await jwtVerify(token, obtenerSecreto(), {
      algorithms: ["HS256"],
    });

    if (!payload.sub) {
      return { valido: false, motivo: "INVALIDO" };
    }

    return { valido: true, id: payload.sub };
  } catch (error) {
    if (error instanceof errors.JWTExpired) {
      return { valido: false, motivo: "EXPIRADO" };
    }

    return { valido: false, motivo: "INVALIDO" };
  }
}
