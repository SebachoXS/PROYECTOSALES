"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export type ErroresEmpresa = {
  nombre?: string;
  unidadMedida?: string;
  general?: string;
};

export type EstadoFormularioEmpresa = {
  ok: boolean;
  errores: ErroresEmpresa;
  /** Lo que escribió el usuario, para conservarlo cuando hay errores. */
  valores?: { nombre: string; unidadMedida: string };
  mensaje?: string;
};

// Supuesto: normalización mínima para guardar nombreNormalizado.
// TI-02.2 la reemplaza por normalizarNombre() de lib/validaciones/empresa.ts.
function normalizar(nombre: string): string {
  return nombre.trim().toLowerCase();
}

function leerFormulario(formData: FormData) {
  return {
    nombre: String(formData.get("nombre") ?? "").trim(),
    unidadMedida: String(formData.get("unidadMedida") ?? "").trim(),
  };
}

// Validación básica de campos vacíos (la validación completa con Zod y
// duplicados se agrega en TI-02.2).
function validarBasico(valores: { nombre: string; unidadMedida: string }): ErroresEmpresa {
  const errores: ErroresEmpresa = {};
  if (!valores.nombre) errores.nombre = "El nombre de la empresa es obligatorio.";
  if (!valores.unidadMedida) errores.unidadMedida = "La unidad de medida es obligatoria.";
  return errores;
}

export async function crearEmpresa(
  _estadoAnterior: EstadoFormularioEmpresa,
  formData: FormData,
): Promise<EstadoFormularioEmpresa> {
  const valores = leerFormulario(formData);
  const errores = validarBasico(valores);
  if (Object.keys(errores).length > 0) {
    return { ok: false, errores, valores };
  }

  try {
    await prisma.empresa.create({
      data: {
        nombre: valores.nombre,
        nombreNormalizado: normalizar(valores.nombre),
        unidadMedida: valores.unidadMedida,
      },
    });
  } catch {
    return {
      ok: false,
      errores: { general: "No se pudo guardar la empresa. Inténtelo de nuevo." },
      valores,
    };
  }

  revalidatePath("/empresas");
  return { ok: true, errores: {}, mensaje: `Empresa «${valores.nombre}» registrada.` };
}

export async function editarEmpresa(
  id: string,
  _estadoAnterior: EstadoFormularioEmpresa,
  formData: FormData,
): Promise<EstadoFormularioEmpresa> {
  const valores = leerFormulario(formData);
  const errores = validarBasico(valores);
  if (Object.keys(errores).length > 0) {
    return { ok: false, errores, valores };
  }

  try {
    await prisma.empresa.update({
      where: { id },
      data: {
        nombre: valores.nombre,
        nombreNormalizado: normalizar(valores.nombre),
        unidadMedida: valores.unidadMedida,
      },
    });
  } catch {
    return {
      ok: false,
      errores: { general: "No se pudo guardar la empresa. Inténtelo de nuevo." },
      valores,
    };
  }

  revalidatePath("/empresas");
  revalidatePath(`/empresas/${id}`);
  redirect(`/empresas/${id}`);
}
