"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  normalizarNombre,
  validarEmpresa,
  type DatosEmpresa,
  type ErroresCamposEmpresa,
} from "@/lib/validaciones/empresa";

export type ErroresEmpresa = ErroresCamposEmpresa & { general?: string };

export type EstadoFormularioEmpresa = {
  ok: boolean;
  errores: ErroresEmpresa;
  /** Lo que escribió el usuario, para conservarlo cuando hay errores. */
  valores?: DatosEmpresa;
  mensaje?: string;
};

function leerFormulario(formData: FormData): DatosEmpresa {
  return {
    nombre: String(formData.get("nombre") ?? ""),
    unidadMedida: String(formData.get("unidadMedida") ?? ""),
  };
}

function errorDuplicado(nombre: string): ErroresEmpresa {
  return { nombre: `Ya existe una empresa con el nombre «${nombre}».` };
}

/**
 * Valida y guarda una empresa: la crea si no se indica id o edita la existente.
 * Devuelve los errores, o null si se guardó.
 */
async function guardarEmpresa(
  valores: DatosEmpresa,
  id?: string,
): Promise<ErroresEmpresa | null> {
  const validacion = validarEmpresa(valores);
  if (!validacion.ok) return validacion.errores;

  const { nombre, unidadMedida } = validacion.datos;
  const nombreNormalizado = normalizarNombre(nombre);
  const data = { nombre, nombreNormalizado, unidadMedida };

  try {
    const existente = await prisma.empresa.findUnique({ where: { nombreNormalizado } });
    if (existente && existente.id !== id) return errorDuplicado(nombre);

    if (id) {
      await prisma.empresa.update({ where: { id }, data });
    } else {
      await prisma.empresa.create({ data });
    }
    return null;
  } catch (error) {
    // Otra persona pudo registrar el mismo nombre después de la búsqueda.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return errorDuplicado(nombre);
    }
    return { general: "No se pudo guardar la empresa. Inténtelo de nuevo." };
  }
}

export async function crearEmpresa(
  _estadoAnterior: EstadoFormularioEmpresa,
  formData: FormData,
): Promise<EstadoFormularioEmpresa> {
  const valores = leerFormulario(formData);
  const errores = await guardarEmpresa(valores);
  if (errores) return { ok: false, errores, valores };

  revalidatePath("/empresas");
  return { ok: true, errores: {}, mensaje: `Empresa «${valores.nombre.trim()}» registrada.` };
}

export async function editarEmpresa(
  id: string,
  _estadoAnterior: EstadoFormularioEmpresa,
  formData: FormData,
): Promise<EstadoFormularioEmpresa> {
  const valores = leerFormulario(formData);
  const errores = await guardarEmpresa(valores, id);
  if (errores) return { ok: false, errores, valores };

  revalidatePath("/empresas");
  revalidatePath(`/empresas/${id}`);
  redirect(`/empresas/${id}`);
}

/**
 * Elimina la empresa y, en cascada (onDelete: Cascade), sus escenarios con
 * sus ventas históricas y líneas de producto.
 */
export async function eliminarEmpresa(id: string): Promise<void> {
  try {
    await prisma.empresa.delete({ where: { id } });
  } catch (error) {
    // Si ya no existe (P2025), no hay nada que eliminar.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")) throw error;
  }
  revalidatePath("/empresas");
  redirect("/empresas?eliminada=1");
}
