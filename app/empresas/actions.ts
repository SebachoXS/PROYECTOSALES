"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { UsuarioSesion } from "@/lib/auth/acceso";
import { exigirAccesoEmpresa, exigirSesion } from "@/lib/auth/sesion";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { registrarCalculo } from "@/lib/datos/calculos";
import { copiaEmpresa } from "@/lib/datos/copias";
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
  usuario?: UsuarioSesion,
): Promise<ErroresEmpresa | null> {
  const validacion = validarEmpresa(valores);
  if (!validacion.ok) return validacion.errores;

  const { nombre, unidadMedida } = validacion.datos;
  const nombreNormalizado = normalizarNombre(nombre);
  const data = { nombre, nombreNormalizado, unidadMedida };

  try {
    const existente = await prisma.empresa.findUnique({ where: { nombreNormalizado } });
    if (existente && existente.id !== id) return errorDuplicado(nombre);

    await prisma.$transaction(async (tx) => {
      if (id) {
        const antes = await tx.empresa.findUniqueOrThrow({
          where: { id },
          include: { escenarios: { select: { id: true } } },
        });
        await tx.empresa.update({ where: { id }, data });
        await registrarBitacora(tx, {
          accion: "EDITAR",
          entidad: "EMPRESA",
          entidadId: id,
          empresaId: id,
          descripcion: `Empresa «${nombre}» editada.`,
          datos: {
            antes: { nombre: antes.nombre, unidadMedida: antes.unidadMedida },
            despues: { nombre, unidadMedida },
          },
        });
        // La unidad aparece en la interpretación de cada cálculo: se recalcula.
        if (antes.unidadMedida !== unidadMedida) {
          for (const escenario of antes.escenarios) {
            await registrarCalculo(tx, escenario.id, "EMPRESA");
          }
        }
      } else {
        const creada = await tx.empresa.create({ data });
        if (usuario?.rol === "ANALISTA") {
          await tx.usuarioEmpresa.create({
            data: { usuarioId: usuario.id, empresaId: creada.id },
          });
        }
        await registrarBitacora(tx, {
          accion: "CREAR",
          entidad: "EMPRESA",
          entidadId: creada.id,
          empresaId: creada.id,
          descripcion: `Empresa «${nombre}» registrada.`,
          datos: { nombre, unidadMedida, moneda: creada.moneda },
        });
      }
    });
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
  const usuario = await exigirSesion();
  const valores = leerFormulario(formData);
  const errores = await guardarEmpresa(valores, undefined, usuario);
  if (errores) return { ok: false, errores, valores };

  revalidatePath("/empresas");
  return { ok: true, errores: {}, mensaje: `Empresa «${valores.nombre.trim()}» registrada.` };
}

export async function editarEmpresa(
  id: string,
  _estadoAnterior: EstadoFormularioEmpresa,
  formData: FormData,
): Promise<EstadoFormularioEmpresa> {
  await exigirAccesoEmpresa(id);
  const valores = leerFormulario(formData);
  const errores = await guardarEmpresa(valores, id);
  if (errores) return { ok: false, errores, valores };

  revalidatePath("/empresas");
  revalidatePath(`/empresas/${id}`);
  redirect(`/empresas/${id}`);
}

/**
 * Elimina la empresa y, en cascada (onDelete: Cascade), sus escenarios con
 * sus ventas, líneas y cálculos. Antes guarda en la bitácora una copia
 * completa de todo lo eliminado.
 */
export async function eliminarEmpresa(id: string): Promise<void> {
  await exigirAccesoEmpresa(id);
  await prisma.$transaction(async (tx) => {
    const copia = await copiaEmpresa(tx, id);
    // Si ya no existe, no hay nada que eliminar.
    if (!copia) return;
    const calculos = copia.escenarios.reduce((total, e) => total + e.calculos.length, 0);
    await registrarBitacora(tx, {
      accion: "ELIMINAR",
      entidad: "EMPRESA",
      entidadId: id,
      empresaId: id,
      descripcion: `Empresa «${copia.nombre}» eliminada (${copia.escenarios.length} escenarios, ${calculos} cálculos).`,
      datos: copia,
    });
    await tx.empresa.delete({ where: { id } });
  });
  revalidatePath("/empresas");
  redirect("/empresas?eliminada=1");
}
