import Decimal from "decimal.js";
import { z } from "zod";
import { normalizarNombre } from "./empresa";
import { formatearDecimal } from "@/lib/formato";

const PATRON_NUMERO = /^-?\d+(\.\d+)?$/;

/**
 * Campo decimal escrito en el formulario ("38", "38,00", "33.33") → texto
 * canónico para guardarlo como Decimal ("38", "33.33").
 * Debe ser > 0, con hasta 2 decimales y, si se indica, ≤ máximo.
 */
/** Precio máximo admitido por la columna DECIMAL(12,2) de la base de datos (con margen). */
export const PRECIO_MAXIMO = 1_000_000_000;

function campoDecimal(etiqueta: string, maximo?: number) {
  return z.string().transform((valor, ctx) => {
    const texto = valor.trim().replace(",", ".");
    if (texto === "") {
      ctx.addIssue({ code: "custom", message: `${etiqueta} es obligatorio.` });
      return z.NEVER;
    }
    if (!PATRON_NUMERO.test(texto)) {
      ctx.addIssue({ code: "custom", message: `${etiqueta} debe ser un número.` });
      return z.NEVER;
    }
    const numero = new Decimal(texto);
    if (numero.lte(0)) {
      ctx.addIssue({ code: "custom", message: `${etiqueta} debe ser mayor que 0.` });
      return z.NEVER;
    }
    if (maximo !== undefined && numero.gt(maximo)) {
      ctx.addIssue({
        code: "custom",
        message: `${etiqueta} no puede ser mayor que ${formatearDecimal(maximo, 2, { sinCerosSobrantes: true })}.`,
      });
      return z.NEVER;
    }
    if (numero.decimalPlaces() > 2) {
      ctx.addIssue({ code: "custom", message: `${etiqueta} admite hasta 2 decimales.` });
      return z.NEVER;
    }
    return numero.toFixed();
  });
}

export const esquemaLinea = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre de la línea es obligatorio.")
    .max(60, "El nombre no puede superar los 60 caracteres."),
  participacion: campoDecimal("La participación", 100),
  // Máximo de la columna DECIMAL(12,2) con margen.
  precio: campoDecimal("El precio", PRECIO_MAXIMO),
});

export type DatosLinea = z.infer<typeof esquemaLinea>;
export type ErroresFilaLinea = { nombre?: string; participacion?: string; precio?: string };

/**
 * Valida cada fila y que los nombres no se repitan en el escenario
 * (sin mayúsculas ni espacios sobrantes). Errores por índice de fila.
 */
export function validarLineas(
  filas: { nombre: string; participacion: string; precio: string }[],
): { ok: true; datos: DatosLinea[] } | { ok: false; errores: Record<number, ErroresFilaLinea> } {
  const datos: DatosLinea[] = [];
  const errores: Record<number, ErroresFilaLinea> = {};
  const vistos = new Set<string>();

  filas.forEach((fila, indice) => {
    const resultado = esquemaLinea.safeParse(fila);
    const erroresFila: ErroresFilaLinea = {};
    if (resultado.success) {
      datos.push(resultado.data);
    } else {
      const { fieldErrors } = z.flattenError(resultado.error);
      erroresFila.nombre = fieldErrors.nombre?.[0];
      erroresFila.participacion = fieldErrors.participacion?.[0];
      erroresFila.precio = fieldErrors.precio?.[0];
    }

    const clave = normalizarNombre(fila.nombre);
    if (clave && vistos.has(clave) && !erroresFila.nombre) {
      erroresFila.nombre = `La línea «${fila.nombre.trim()}» está repetida.`;
    }
    vistos.add(clave);

    if (Object.values(erroresFila).some(Boolean)) errores[indice] = erroresFila;
  });

  return Object.keys(errores).length > 0 ? { ok: false, errores } : { ok: true, datos };
}

/** Texto de un porcentaje con coma decimal: 99.99 → "99,99". */
function textoPorcentaje(valor: Decimal): string {
  return valor.toFixed().replace(".", ",");
}

/**
 * Reglas para poder calcular (CP-11): al menos una línea y participaciones que
 * sumen exactamente 100 (comparación con decimal.js). Devuelve los errores.
 */
export function validarParticipacion(lineas: { participacion: Decimal.Value }[]): string[] {
  if (lineas.length === 0) return ["Registre al menos una línea de producto."];

  const suma = lineas.reduce((total, l) => total.plus(new Decimal(l.participacion)), new Decimal(0));
  if (!suma.equals(100)) {
    return [`La participación suma ${textoPorcentaje(suma)} %; debe sumar 100 %.`];
  }
  return [];
}
