import Decimal from "decimal.js";
import { z } from "zod";
import { TIPOS_COEFICIENTES, TIPOS_PERIODO, type TipoPeriodo } from "@/lib/constantes";
import { normalizarNombre } from "./empresa";

export const HORIZONTE_POR_DEFECTO = 3;

/** Nombre de cada tipo de período para mostrar en pantalla. */
export const NOMBRES_TIPO_PERIODO: Record<TipoPeriodo, string> = {
  SEMANAL: "Semanal",
  MENSUAL: "Mensual",
  TRIMESTRAL: "Trimestral",
  ANUAL: "Anual",
};

/** Supuesto: valor absoluto máximo de a y b, dentro de la columna DECIMAL(14,4). */
export const COEFICIENTE_MAXIMO = 1_000_000_000;

/** Coeficiente escrito en el formulario ("766", "-20,5") → texto canónico. Acepta negativos y 0. */
function campoCoeficiente(nombre: string) {
  return z.string().transform((valor, ctx) => {
    const error = (message: string) => {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    };
    const texto = valor.trim().replace("−", "-").replace(",", ".");
    if (texto === "") return error(`El coeficiente ${nombre} es obligatorio.`);
    if (!/^-?\d+(\.\d+)?$/.test(texto)) return error(`El coeficiente ${nombre} debe ser un número.`);
    const numero = new Decimal(texto);
    if (numero.decimalPlaces() > 4) return error(`El coeficiente ${nombre} admite hasta 4 decimales.`);
    if (numero.abs().gt(COEFICIENTE_MAXIMO)) return error(`El coeficiente ${nombre} es demasiado grande.`);
    return numero.toFixed();
  });
}

const esquemaManuales = z.object({
  aManual: campoCoeficiente("a"),
  bManual: campoCoeficiente("b"),
});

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
  tipoCoeficientes: z.enum(TIPOS_COEFICIENTES, "Seleccione de dónde salen los coeficientes.").default("CALCULADOS"),
});

export type DatosEscenario = z.infer<typeof esquemaEscenario> & {
  /** null con coeficientes calculados. Supuesto: al volver a calculados no se conservan los escritos. */
  aManual: string | null;
  bManual: string | null;
};

/** Lo que llega del formulario, antes de validar. */
export type EntradaEscenario = { nombre: string; tipoPeriodo: string; horizonte: string } & Partial<
  Record<"tipoCoeficientes" | "aManual" | "bManual", string>
>;

export type ErroresCamposEscenario = Partial<Record<keyof DatosEscenario, string>>;

/** Valida los datos y deja un solo mensaje (el primero) por campo. */
export function validarEscenario(
  valores: EntradaEscenario,
): { ok: true; datos: DatosEscenario } | { ok: false; errores: ErroresCamposEscenario } {
  const resultado = esquemaEscenario.safeParse(valores);
  // a y b solo se revisan con coeficientes manuales; los errores se muestran junto con los demás.
  const manuales =
    valores.tipoCoeficientes === "MANUALES"
      ? esquemaManuales.safeParse({ aManual: valores.aManual ?? "", bManual: valores.bManual ?? "" })
      : { success: true as const, data: { aManual: null, bManual: null } };
  if (resultado.success && manuales.success) {
    return { ok: true, datos: { ...resultado.data, ...manuales.data } };
  }

  const campos = resultado.success ? {} : z.flattenError(resultado.error).fieldErrors;
  const camposManuales = manuales.success ? {} : z.flattenError(manuales.error).fieldErrors;
  return {
    ok: false,
    errores: {
      nombre: campos.nombre?.[0],
      tipoPeriodo: campos.tipoPeriodo?.[0],
      horizonte: campos.horizonte?.[0],
      tipoCoeficientes: campos.tipoCoeficientes?.[0],
      aManual: camposManuales.aManual?.[0],
      bManual: camposManuales.bManual?.[0],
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
