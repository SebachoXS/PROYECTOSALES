import { z } from "zod";

/** Nombre para comparar: sin espacios sobrantes y en minúsculas. */
export function normalizarNombre(nombre: string): string {
  return nombre.trim().replace(/\s+/g, " ").toLowerCase();
}

export const esquemaEmpresa = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre de la empresa es obligatorio.")
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  unidadMedida: z
    .string()
    .trim()
    .min(1, "La unidad de medida es obligatoria.")
    .max(30, "La unidad de medida no puede superar los 30 caracteres."),
});

export type DatosEmpresa = z.infer<typeof esquemaEmpresa>;

export type ErroresCamposEmpresa = Partial<Record<keyof DatosEmpresa, string>>;

/** Valida los datos y deja un solo mensaje (el primero) por campo. */
export function validarEmpresa(
  valores: DatosEmpresa,
): { ok: true; datos: DatosEmpresa } | { ok: false; errores: ErroresCamposEmpresa } {
  const resultado = esquemaEmpresa.safeParse(valores);
  if (resultado.success) return { ok: true, datos: resultado.data };

  const { fieldErrors } = z.flattenError(resultado.error);
  return {
    ok: false,
    errores: {
      nombre: fieldErrors.nombre?.[0],
      unidadMedida: fieldErrors.unidadMedida?.[0],
    },
  };
}
