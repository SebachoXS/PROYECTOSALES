import type { LineaProducto } from "@prisma/client";

/** Línea guardada → fila de la tabla editable (Decimal de Prisma → texto con coma decimal). */
export function filaEditable(linea: Pick<LineaProducto, "id" | "nombre" | "participacion" | "precio">) {
  return {
    id: linea.id,
    nombre: linea.nombre,
    participacion: linea.participacion.toFixed().replace(".", ","),
    precio: linea.precio.toFixed(2).replace(".", ","),
  };
}
