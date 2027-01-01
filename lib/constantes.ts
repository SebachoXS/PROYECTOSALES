// Valores fijos del dominio. Se guardan como String (validados con Zod, estas
// constantes y restricciones CHECK de la base de datos).

export const TIPOS_PERIODO = [
  "SEMANAL",
  "MENSUAL",
  "TRIMESTRAL",
  "ANUAL",
] as const;

export type TipoPeriodo = (typeof TIPOS_PERIODO)[number];

/** De dónde salen a y b: mínimos cuadrados o escritos por el analista (HU-11). */
export const TIPOS_COEFICIENTES = ["CALCULADOS", "MANUALES"] as const;

export type TipoCoeficientes = (typeof TIPOS_COEFICIENTES)[number];

export const ROLES = ["ADMINISTRADOR", "ANALISTA", "GERENTE"] as const;

export type Rol = (typeof ROLES)[number];

/**
 * Unidades de medida que se ofrecen en la lista desplegable. Si la empresa
 * usa otra, se elige "Otra…" y se escribe (se guarda como texto libre).
 */
export const UNIDADES_MEDIDA = [
  "unidades",
  "pares",
  "cajas",
  "paquetes",
  "docenas",
  "kilogramos",
  "toneladas",
  "litros",
  "galones",
  "metros",
] as const;
