// Valores fijos del dominio. SQLite no admite enum de Prisma, por lo que se
// guardan como String y se validan con estas constantes.

export const TIPOS_PERIODO = [
  "SEMANAL",
  "MENSUAL",
  "TRIMESTRAL",
  "ANUAL",
] as const;

export type TipoPeriodo = (typeof TIPOS_PERIODO)[number];

export const ROLES = ["ADMINISTRADOR", "ANALISTA", "GERENTE"] as const;

export type Rol = (typeof ROLES)[number];
