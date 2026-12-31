import { z } from "zod";
import { ROLES, type Rol } from "@/lib/constantes";

/** Rango permitido para contraseñas: bcrypt solo procesa los primeros 72 bytes UTF-8. */
export const MIN_BYTES_CONTRASENA = 8;
export const MAX_BYTES_CONTRASENA = 72;

export const NOMBRES_ROL: Record<Rol, string> = {
  ADMINISTRADOR: "Administrador",
  ANALISTA: "Analista",
  GERENTE: "Gerente",
};

/** Longitud en bytes UTF-8 (válido en Node y navegador). */
export function bytesUtf8(texto: string): number {
  return new TextEncoder().encode(texto).length;
}

const esquemaContrasena = z
  .string()
  .refine((valor) => bytesUtf8(valor) >= MIN_BYTES_CONTRASENA, {
    message: `La contraseña debe tener al menos ${MIN_BYTES_CONTRASENA} bytes.`,
  })
  .refine((valor) => bytesUtf8(valor) <= MAX_BYTES_CONTRASENA, {
    message: `La contraseña no puede superar los ${MAX_BYTES_CONTRASENA} bytes.`,
  });

const esquemaContrasenaOpcional = z
  .string()
  .optional()
  .transform((valor) => (valor === undefined || valor === "" ? undefined : valor))
  .refine(
    (valor) => valor === undefined || bytesUtf8(valor) >= MIN_BYTES_CONTRASENA,
    { message: `La contraseña debe tener al menos ${MIN_BYTES_CONTRASENA} bytes.` },
  )
  .refine(
    (valor) => valor === undefined || bytesUtf8(valor) <= MAX_BYTES_CONTRASENA,
    { message: `La contraseña no puede superar los ${MAX_BYTES_CONTRASENA} bytes.` },
  );

const esquemaBaseUsuario = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  correo: z
    .string()
    .trim()
    .min(1, "El correo es obligatorio.")
    .toLowerCase()
    .pipe(z.email("Ingrese un correo válido.")),
  rol: z.enum(ROLES, { message: "Seleccione un rol válido." }),
  empresaIds: z
    .array(z.string().trim().min(1))
    .transform((ids) => Array.from(new Set(ids))),
});

function validarEmpresasSegunRol(
  datos: { rol: Rol; empresaIds: string[] },
  ctx: z.RefinementCtx,
) {
  if (datos.rol !== "ADMINISTRADOR" && datos.empresaIds.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["empresaIds"],
      message: "Asigne al menos una empresa para los roles analista y gerente.",
    });
  }
}

export const esquemaCrearUsuario = esquemaBaseUsuario
  .extend({ contrasena: esquemaContrasena })
  .superRefine(validarEmpresasSegunRol);

export const esquemaEditarUsuario = esquemaBaseUsuario
  .extend({ contrasena: esquemaContrasenaOpcional })
  .superRefine(validarEmpresasSegunRol);

export type DatosCrearUsuario = z.infer<typeof esquemaCrearUsuario>;
export type DatosEditarUsuario = z.infer<typeof esquemaEditarUsuario>;

/** Valores que pueden volver al formulario tras un error (nunca incluye contraseña). */
export type ValoresFormularioUsuario = {
  nombre: string;
  correo: string;
  rol: string;
  empresaIds: string[];
};

export type ErroresCamposUsuario = Partial<
  Record<keyof DatosCrearUsuario, string>
>;

function extraerErrores<T extends DatosCrearUsuario | DatosEditarUsuario>(
  error: z.ZodError<T>,
): ErroresCamposUsuario {
  const fieldErrors = z.flattenError(error).fieldErrors as Partial<
    Record<keyof DatosCrearUsuario, string[]>
  >;
  return {
    nombre: fieldErrors.nombre?.[0],
    correo: fieldErrors.correo?.[0],
    rol: fieldErrors.rol?.[0],
    contrasena: fieldErrors.contrasena?.[0],
    empresaIds: fieldErrors.empresaIds?.[0],
  };
}

/** Valida los datos de alta de un usuario. */
export function validarCrearUsuario(
  valores: ValoresFormularioUsuario & { contrasena: string },
): { ok: true; datos: DatosCrearUsuario } | { ok: false; errores: ErroresCamposUsuario } {
  const resultado = esquemaCrearUsuario.safeParse(valores);
  if (resultado.success) return { ok: true, datos: resultado.data };
  return { ok: false, errores: extraerErrores(resultado.error) };
}

/** Valida los datos de edición de un usuario (contraseña opcional). */
export function validarEditarUsuario(
  valores: ValoresFormularioUsuario & { contrasena?: string },
): { ok: true; datos: DatosEditarUsuario } | { ok: false; errores: ErroresCamposUsuario } {
  const resultado = esquemaEditarUsuario.safeParse(valores);
  if (resultado.success) return { ok: true, datos: resultado.data };
  return { ok: false, errores: extraerErrores(resultado.error) };
}
