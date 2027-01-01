"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
import { registrarBitacora } from "@/lib/datos/bitacora";
import { registrarCalculo } from "@/lib/datos/calculos";
import { copiaEscenario } from "@/lib/datos/copias";
import { prisma } from "@/lib/prisma";
import { normalizarNombre } from "@/lib/validaciones/empresa";
import {
  nombreCopia,
  validarEscenario,
  type EntradaEscenario,
  type ErroresCamposEscenario,
} from "@/lib/validaciones/escenario";

export type ErroresEscenario = ErroresCamposEscenario & { general?: string };

export type EstadoFormularioEscenario = {
  ok: boolean;
  errores: ErroresEscenario;
  /** Lo que escribió el usuario, para conservarlo cuando hay errores. */
  valores?: EntradaEscenario;
  mensaje?: string;
};

function leerFormulario(formData: FormData): EntradaEscenario {
  return {
    nombre: String(formData.get("nombre") ?? ""),
    tipoPeriodo: String(formData.get("tipoPeriodo") ?? ""),
    horizonte: String(formData.get("horizonte") ?? ""),
    tipoCoeficientes: String(formData.get("tipoCoeficientes") ?? "CALCULADOS"),
    aManual: String(formData.get("aManual") ?? ""),
    bManual: String(formData.get("bManual") ?? ""),
  };
}

function errorDuplicado(nombre: string): ErroresEscenario {
  return { nombre: `Ya existe un escenario con el nombre «${nombre}» en esta empresa.` };
}

/** ¿Hay otro escenario de la empresa con el mismo nombre (sin mayúsculas)? */
async function nombreOcupado(empresaId: string, nombre: string, excluirId?: string) {
  const escenarios = await prisma.escenario.findMany({
    where: { empresaId, NOT: excluirId ? { id: excluirId } : undefined },
    select: { nombre: true },
  });
  const buscado = normalizarNombre(nombre);
  return escenarios.some((e) => normalizarNombre(e.nombre) === buscado);
}

function esDuplicadoPrisma(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function crearEscenario(
  empresaId: string,
  _estadoAnterior: EstadoFormularioEscenario,
  formData: FormData,
): Promise<EstadoFormularioEscenario> {
  await exigirAccesoEmpresa(empresaId);
  const valores = leerFormulario(formData);
  const validacion = validarEscenario(valores);
  if (!validacion.ok) return { ok: false, errores: validacion.errores, valores };
  const datos = validacion.datos;

  try {
    if (await nombreOcupado(empresaId, datos.nombre)) {
      return { ok: false, errores: errorDuplicado(datos.nombre), valores };
    }
    await prisma.$transaction(async (tx) => {
      const creado = await tx.escenario.create({ data: { ...datos, empresaId } });
      await registrarBitacora(tx, {
        accion: "CREAR",
        entidad: "ESCENARIO",
        entidadId: creado.id,
        empresaId,
        escenarioId: creado.id,
        descripcion: `Escenario «${creado.nombre}» creado.`,
        datos: datos,
      });
    });
  } catch (error) {
    if (esDuplicadoPrisma(error)) return { ok: false, errores: errorDuplicado(datos.nombre), valores };
    return { ok: false, errores: { general: "No se pudo guardar el escenario." }, valores };
  }

  revalidatePath(`/empresas/${empresaId}`);
  revalidatePath("/empresas");
  return { ok: true, errores: {}, mensaje: `Escenario «${datos.nombre}» creado.` };
}

export async function editarEscenario(
  id: string,
  _estadoAnterior: EstadoFormularioEscenario,
  formData: FormData,
): Promise<EstadoFormularioEscenario> {
  const actualEmpresa = await prisma.escenario.findUnique({
    where: { id },
    select: { empresaId: true },
  });
  if (actualEmpresa) await exigirAccesoEmpresa(actualEmpresa.empresaId);
  const valores = leerFormulario(formData);
  const validacion = validarEscenario(valores);
  if (!validacion.ok) return { ok: false, errores: validacion.errores, valores };
  const datos = validacion.datos;

  const actual = await prisma.escenario.findUnique({
    where: { id },
    include: { _count: { select: { ventas: true } } },
  });
  if (!actual) return { ok: false, errores: { general: "El escenario no existe." }, valores };

  if (actual.tipoPeriodo !== datos.tipoPeriodo && actual._count.ventas > 0) {
    return {
      ok: false,
      errores: {
        tipoPeriodo:
          "No se puede cambiar el tipo de período porque el escenario ya tiene ventas históricas.",
      },
      valores,
    };
  }

  try {
    if (await nombreOcupado(actual.empresaId, datos.nombre, id)) {
      return { ok: false, errores: errorDuplicado(datos.nombre), valores };
    }
    await prisma.$transaction(async (tx) => {
      await tx.escenario.update({ where: { id }, data: datos });
      await registrarBitacora(tx, {
        accion: "EDITAR",
        entidad: "ESCENARIO",
        entidadId: id,
        empresaId: actual.empresaId,
        escenarioId: id,
        descripcion: `Escenario «${datos.nombre}» editado.`,
        datos: {
          antes: {
            nombre: actual.nombre,
            tipoPeriodo: actual.tipoPeriodo,
            horizonte: actual.horizonte,
            tipoCoeficientes: actual.tipoCoeficientes,
            aManual: actual.aManual?.toString() ?? null,
            bManual: actual.bManual?.toString() ?? null,
          },
          despues: datos,
        },
      });
      // El horizonte y los coeficientes cambian la proyección: se guarda el cálculo nuevo.
      await registrarCalculo(tx, id, "ESCENARIO");
    });
  } catch (error) {
    if (esDuplicadoPrisma(error)) return { ok: false, errores: errorDuplicado(datos.nombre), valores };
    return { ok: false, errores: { general: "No se pudo guardar el escenario." }, valores };
  }

  revalidatePath(`/escenarios/${id}`, "layout");
  revalidatePath(`/empresas/${actual.empresaId}`);
  revalidatePath("/empresas");
  return { ok: true, errores: {}, mensaje: "Cambios guardados." };
}

/**
 * Duplica un escenario como copia independiente, en una transacción:
 * escenario, ventas históricas y líneas (reasignando parentId a los nuevos ids).
 */
export async function duplicarEscenario(id: string): Promise<void> {
  const original = await prisma.escenario.findUnique({
    where: { id },
    select: { empresaId: true },
  });
  if (original) await exigirAccesoEmpresa(original.empresaId);
  const nuevo = await prisma.$transaction(async (tx) => {
    const original = await tx.escenario.findUniqueOrThrow({
      where: { id },
      include: { ventas: true, lineas: true },
    });
    const hermanos = await tx.escenario.findMany({
      where: { empresaId: original.empresaId },
      select: { nombre: true },
    });

    const copia = await tx.escenario.create({
      data: {
        empresaId: original.empresaId,
        nombre: nombreCopia(original.nombre, hermanos.map((h) => h.nombre)),
        tipoPeriodo: original.tipoPeriodo,
        horizonte: original.horizonte,
        tipoCoeficientes: original.tipoCoeficientes,
        aManual: original.aManual,
        bManual: original.bManual,
        ventas: {
          create: original.ventas.map(({ x, etiqueta, unidades }) => ({ x, etiqueta, unidades })),
        },
      },
    });

    // 1) Se crean todas las líneas sin padre y se guarda id viejo → id nuevo.
    const idNuevo = new Map<string, string>();
    for (const linea of original.lineas) {
      const creada = await tx.lineaProducto.create({
        data: {
          escenarioId: copia.id,
          nombre: linea.nombre,
          participacion: linea.participacion,
          precio: linea.precio,
          orden: linea.orden,
        },
      });
      idNuevo.set(linea.id, creada.id);
    }
    // 2) Se reasigna el padre de las subcategorías con los ids nuevos.
    for (const linea of original.lineas) {
      if (linea.parentId) {
        await tx.lineaProducto.update({
          where: { id: idNuevo.get(linea.id)! },
          data: { parentId: idNuevo.get(linea.parentId) ?? null },
        });
      }
    }
    await registrarBitacora(tx, {
      accion: "DUPLICAR",
      entidad: "ESCENARIO",
      entidadId: copia.id,
      empresaId: original.empresaId,
      escenarioId: copia.id,
      descripcion: `Escenario «${copia.nombre}» creado como copia de «${original.nombre}».`,
      datos: { originalId: original.id, original: original.nombre, copia: copia.nombre },
    });
    await registrarCalculo(tx, copia.id, "DUPLICADO");
    return copia;
  });

  revalidatePath(`/empresas/${nuevo.empresaId}`);
  redirect(`/escenarios/${nuevo.id}`);
}

/**
 * Elimina el escenario con sus ventas, líneas y cálculos (en cascada). Antes
 * guarda en la bitácora una copia completa de todo lo eliminado.
 */
export async function eliminarEscenario(id: string): Promise<void> {
  const escenario = await prisma.escenario.findUnique({ where: { id }, select: { empresaId: true } });
  if (!escenario) redirect("/empresas");
  await exigirAccesoEmpresa(escenario.empresaId);
  await prisma.$transaction(async (tx) => {
    const copia = await copiaEscenario(tx, id);
    if (!copia) return;
    await registrarBitacora(tx, {
      accion: "ELIMINAR",
      entidad: "ESCENARIO",
      entidadId: id,
      empresaId: copia.empresaId,
      escenarioId: id,
      descripcion: `Escenario «${copia.nombre}» eliminado (${copia.ventas.length} períodos, ${copia.lineas.length} líneas, ${copia.calculos.length} cálculos).`,
      datos: copia,
    });
    await tx.escenario.delete({ where: { id } });
  });
  revalidatePath(`/empresas/${escenario.empresaId}`);
  revalidatePath("/empresas");
  redirect(`/empresas/${escenario.empresaId}?eliminado=1`);
}
