import type { Prisma } from "@prisma/client";
import { idUsuarioActual } from "@/lib/auth/usuarioActual";

export const ACCIONES_BITACORA = [
  "CREAR",
  "EDITAR",
  "ELIMINAR",
  "DUPLICAR",
  "GUARDAR_HISTORICOS",
  "GUARDAR_LINEAS",
  "CALCULAR",
] as const;
export type AccionBitacora = (typeof ACCIONES_BITACORA)[number];

export const ENTIDADES_BITACORA = ["EMPRESA", "ESCENARIO", "CALCULO", "USUARIO"] as const;
export type EntidadBitacora = (typeof ENTIDADES_BITACORA)[number];

export const NOMBRES_ACCION: Record<AccionBitacora, string> = {
  CREAR: "Creación",
  EDITAR: "Edición",
  ELIMINAR: "Eliminación",
  DUPLICAR: "Duplicado",
  GUARDAR_HISTORICOS: "Ventas históricas",
  GUARDAR_LINEAS: "Líneas de producto",
  CALCULAR: "Cálculo",
};

export type RegistroBitacora = {
  accion: AccionBitacora;
  entidad: EntidadBitacora;
  entidadId: string;
  empresaId?: string | null;
  escenarioId?: string | null;
  descripcion: string;
  /** Cualquier dato serializable: los Decimal y las fechas se guardan como texto. */
  datos?: unknown;
  /**
   * Quién hizo el cambio. Si se omite, se toma el usuario con sesión iniciada;
   * null (seed o scripts) queda como "Sin registro".
   */
  usuarioId?: string | null;
};

/** Convierte a JSON plano (Decimal → texto, Date → ISO) para la columna Json. */
export function aJson(valor: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(valor)) as Prisma.InputJsonValue;
}

/** Escribe una entrada en la bitácora dentro de la transacción recibida, con el usuario que hizo el cambio. */
export async function registrarBitacora(tx: Prisma.TransactionClient, registro: RegistroBitacora) {
  const usuarioId =
    registro.usuarioId !== undefined ? registro.usuarioId : await idUsuarioActual();
  await tx.bitacora.create({
    data: {
      accion: registro.accion,
      entidad: registro.entidad,
      entidadId: registro.entidadId,
      empresaId: registro.empresaId ?? null,
      escenarioId: registro.escenarioId ?? null,
      descripcion: registro.descripcion,
      datos: registro.datos === undefined ? undefined : aJson(registro.datos),
      usuarioId,
    },
  });
}
