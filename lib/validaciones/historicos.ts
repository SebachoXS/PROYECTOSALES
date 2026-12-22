import { z } from "zod";

/** Mínimo de períodos históricos para calcular la recta (CP-12). */
export const MINIMO_PERIODOS = 5;

/** Máximo admitido por la columna Int de la base de datos (con margen). */
const MAXIMO_UNIDADES = 1_000_000_000;

export const esquemaFilaHistorico = z.object({
  etiqueta: z
    .string()
    .trim()
    .max(40, "La etiqueta no puede superar los 40 caracteres.")
    .optional()
    .transform((valor) => (valor ? valor : null)),
  // Texto del formulario → número. "" → obligatorio; acepta coma decimal para
  // poder decir "debe ser entero" en vez de "no es un número", y espacios como
  // separador de miles ("1 240", también U+202F y U+00A0 al copiar de pantalla).
  unidades: z.preprocess(
    (valor) => {
      if (typeof valor !== "string") return valor;
      const texto = valor.replace(/[\s\u202F\u00A0]/g, "").replace(",", ".");
      return texto === "" ? undefined : Number(texto);
    },
    z
      .number({
        error: (problema) =>
          problema.input === undefined
            ? "Las unidades son obligatorias."
            : "Ingrese un número válido.",
      })
      .int("Las unidades deben ser un número entero.")
      .min(0, "Las unidades no pueden ser negativas.")
      .max(MAXIMO_UNIDADES, "El número de unidades es demasiado grande."),
  ),
});

export type FilaHistorico = z.infer<typeof esquemaFilaHistorico>;
export type ErroresFilaHistorico = { etiqueta?: string; unidades?: string };

/**
 * Valida todas las filas. Devuelve los datos limpios o los errores por índice
 * de fila (para mostrarlos junto a la celda).
 */
export function validarFilas(
  filas: { etiqueta?: string; unidades: unknown }[],
):
  | { ok: true; datos: FilaHistorico[] }
  | { ok: false; errores: Record<number, ErroresFilaHistorico> } {
  const datos: FilaHistorico[] = [];
  const errores: Record<number, ErroresFilaHistorico> = {};

  filas.forEach((fila, indice) => {
    const resultado = esquemaFilaHistorico.safeParse(fila);
    if (resultado.success) {
      datos.push(resultado.data);
    } else {
      const { fieldErrors } = z.flattenError(resultado.error);
      errores[indice] = {
        etiqueta: fieldErrors.etiqueta?.[0],
        unidades: fieldErrors.unidades?.[0],
      };
    }
  });

  return Object.keys(errores).length > 0 ? { ok: false, errores } : { ok: true, datos };
}

/** Asigna X = 1..n consecutivo, sin huecos, en el orden recibido. */
export function renumerar<T extends object>(filas: T[]): (T & { x: number })[] {
  return filas.map((fila, indice) => ({ ...fila, x: indice + 1 }));
}

/** Reglas para poder calcular (CP-12). Devuelve la lista de errores. */
export function validarParaCalculo(unidades: number[]): string[] {
  const errores: string[] = [];
  if (unidades.length < MINIMO_PERIODOS) {
    errores.push(
      `Se necesitan al menos ${MINIMO_PERIODOS} períodos históricos; hay ${unidades.length}.`,
    );
  }
  return errores;
}
