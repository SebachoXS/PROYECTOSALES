import { z } from "zod";
import { TIPOS_PERIODO, type TipoPeriodo } from "@/lib/constantes";
import { normalizarNombre } from "./empresa";

export const HORIZONTE_POR_DEFECTO = 3;

/** Nombre de cada tipo de período para mostrar en pantalla. */
export const NOMBRES_TIPO_PERIODO: Record<TipoPeriodo, string> = {
  SEMANAL: "Semanal",
  MENSUAL: "Mensual",
  TRIMESTRAL: "Trimestral",
  ANUAL: "Anual",
};

export const esquemaEscenario = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre del escenario es obligatorio.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  tipoPeriodo: z.enum(TIPOS_PERIODO, "Seleccione un tipo de período válido."),
  // Vacío → valor por defecto (3).
  horizonte: z.preprocess(
    (valor) => (valor === "" || valor === undefined || valor === null ? HORIZONTE_POR_DEFECTO : valor),
    z.coerce
      .number("El horizonte debe ser un número.")
      .int("El horizonte debe ser un número entero.")
      .min(1, "El horizonte debe estar entre 1 y 12 períodos.")
      .max(12, "El horizonte debe estar entre 1 y 12 períodos."),
  ),
});

export type DatosEscenario = z.infer<typeof esquemaEscenario>;

/** Lo que llega del formulario, antes de validar. */
export type EntradaEscenario = { nombre: string; tipoPeriodo: string; horizonte: string };

export type ErroresCamposEscenario = Partial<Record<keyof DatosEscenario, string>>;

/** Valida los datos y deja un solo mensaje (el primero) por campo. */
export function validarEscenario(
  valores: EntradaEscenario,
): { ok: true; datos: DatosEscenario } | { ok: false; errores: ErroresCamposEscenario } {
  const resultado = esquemaEscenario.safeParse(valores);
  if (resultado.success) return { ok: true, datos: resultado.data };

  const { fieldErrors } = z.flattenError(resultado.error);
  return {
    ok: false,
    errores: {
      nombre: fieldErrors.nombre?.[0],
      tipoPeriodo: fieldErrors.tipoPeriodo?.[0],
      horizonte: fieldErrors.horizonte?.[0],
    },
  };
}

/**
 * Nombre para un escenario duplicado: "X (copia)", y si ya existe,
 * "X (copia 2)", "X (copia 3)"… Compara sin mayúsculas ni espacios sobrantes.
 */
export function nombreCopia(nombre: string, existentes: string[]): string {
  const usados = new Set(existentes.map(normalizarNombre));
  const base = nombre.trim();
  let candidato = `${base} (copia)`;
  for (let numero = 2; usados.has(normalizarNombre(candidato)); numero++) {
    candidato = `${base} (copia ${numero})`;
  }
  return candidato;
}
