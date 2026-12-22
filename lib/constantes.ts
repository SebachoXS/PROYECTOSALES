// Valores fijos del dominio. Se guardan como String (validados con Zod, estas
// constantes y restricciones CHECK de la base de datos).

export const TIPOS_PERIODO = [
  "SEMANAL",
  "MENSUAL",
  "TRIMESTRAL",
  "ANUAL",
] as const;

export type TipoPeriodo = (typeof TIPOS_PERIODO)[number];

export const ROLES = ["ADMINISTRADOR", "ANALISTA", "GERENTE"] as const;

export type Rol = (typeof ROLES)[number];
