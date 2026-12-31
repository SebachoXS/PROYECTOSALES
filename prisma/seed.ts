// Datos de ejemplo: casos de prueba 1 y 2 del Sprint 1 y usuarios de ejemplo del Sprint 2.
// Idempotente: borra las empresas de los casos (con sus escenarios, históricos,
// líneas, cálculos y asignaciones usuario_empresa, por onDelete: Cascade), las
// vuelve a crear, guarda el primer cálculo de cada escenario y actualiza los
// usuarios de ejemplo junto con sus empresas asignadas.
import { PrismaClient } from "@prisma/client";
import { hashContrasena } from "../lib/auth/contrasena";
import type { Rol } from "../lib/constantes";
import { registrarBitacora } from "../lib/datos/bitacora";
import { registrarCalculo } from "../lib/datos/calculos";

const prisma = new PrismaClient();

type Caso = {
  nombre: string;
  unidadMedida: string;
  tipoPeriodo: "SEMANAL" | "MENSUAL" | "TRIMESTRAL" | "ANUAL";
  horizonte: number;
  historicos: { etiqueta: string; unidades: number }[];
  lineas: { nombre: string; participacion: string; precio: string }[];
};

const CASOS: Caso[] = [
  {
    nombre: "Calzados Andinos",
    unidadMedida: "pares",
    tipoPeriodo: "MENSUAL",
    horizonte: 3,
    historicos: [
      { etiqueta: "Enero", unidades: 850 },
      { etiqueta: "Febrero", unidades: 920 },
      { etiqueta: "Marzo", unidades: 980 },
      { etiqueta: "Abril", unidades: 1080 },
      { etiqueta: "Mayo", unidades: 1170 },
    ],
    lineas: [
      { nombre: "Damas", participacion: "45", precio: "38.00" },
      { nombre: "Caballeros", participacion: "35", precio: "45.00" },
      { nombre: "Niños", participacion: "20", precio: "28.00" },
    ],
  },
  {
    nombre: "Empresa Trimestral",
    unidadMedida: "unidades",
    tipoPeriodo: "TRIMESTRAL",
    horizonte: 4,
    historicos: [
      { etiqueta: "T1-2025", unidades: 210 },
      { etiqueta: "T2-2025", unidades: 230 },
      { etiqueta: "T3-2025", unidades: 228 },
      { etiqueta: "T4-2025", unidades: 255 },
      { etiqueta: "T1-2026", unidades: 270 },
      { etiqueta: "T2-2026", unidades: 281 },
    ],
    lineas: [
      { nombre: "A", participacion: "40", precio: "12.50" },
      { nombre: "B", participacion: "30", precio: "8.00" },
      { nombre: "C", participacion: "20", precio: "20.00" },
      { nombre: "D", participacion: "10", precio: "5.75" },
    ],
  },
];

function normalizar(nombre: string): string {
  return nombre.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Caso 3: el caso 1 con subcategorías en Damas (HU-23), como otro escenario de Calzados Andinos. */
async function crearCaso3(empresaId: string) {
  const [caso1] = CASOS;
  const nombre = "Caso 3 – Subcategorías";
  const subcategorias = [
    { nombre: "Botas", participacion: "30", precio: "55.00" },
    { nombre: "Casual", participacion: "50", precio: "35.00" },
    { nombre: "Sandalias", participacion: "20", precio: "25.00" },
  ];
  await prisma.$transaction(async (tx) => {
    const escenario = await tx.escenario.create({
      data: {
        empresaId,
        nombre,
        tipoPeriodo: caso1.tipoPeriodo,
        horizonte: caso1.horizonte,
        ventas: { create: caso1.historicos.map((h, i) => ({ x: i + 1, ...h })) },
        lineas: { create: caso1.lineas.map((l, i) => ({ ...l, orden: i + 1 })) },
      },
      include: { lineas: true },
    });
    const damas = escenario.lineas.find((l) => l.nombre === "Damas")!;
    await tx.lineaProducto.createMany({
      data: subcategorias.map((s, i) => ({ ...s, orden: i + 1, escenarioId: escenario.id, parentId: damas.id })),
    });
    await registrarBitacora(tx, {
      accion: "CREAR",
      entidad: "ESCENARIO",
      entidadId: escenario.id,
      empresaId,
      escenarioId: escenario.id,
      descripcion: `Escenario «${nombre}» cargado con los datos de ejemplo.`,
      datos: { ...caso1, nombre, subcategorias: { Damas: subcategorias } },
    });
    await registrarCalculo(tx, escenario.id, "INICIAL");
  });
  console.log(`Cargado: ${nombre}`);
}

async function main() {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) {
    throw new Error("Falta la variable de entorno SEED_PASSWORD para crear los usuarios de ejemplo.");
  }

  const empresaIdsPorNombre = new Map<string, string>();

  for (const caso of CASOS) {
    const nombreNormalizado = normalizar(caso.nombre);
    await prisma.empresa.deleteMany({ where: { nombreNormalizado } });

    const empresa = await prisma.empresa.create({
      include: { escenarios: true },
      data: {
        nombre: caso.nombre,
        nombreNormalizado,
        unidadMedida: caso.unidadMedida,
        escenarios: {
          create: {
            nombre: "Base",
            tipoPeriodo: caso.tipoPeriodo,
            horizonte: caso.horizonte,
            ventas: {
              create: caso.historicos.map((h, i) => ({
                x: i + 1,
                etiqueta: h.etiqueta,
                unidades: h.unidades,
              })),
            },
            lineas: {
              create: caso.lineas.map((l, i) => ({
                nombre: l.nombre,
                participacion: l.participacion,
                precio: l.precio,
                orden: i + 1,
              })),
            },
          },
        },
      },
    });
    empresaIdsPorNombre.set(nombreNormalizado, empresa.id);
    const escenario = empresa.escenarios[0];
    const registro = await prisma.$transaction(async (tx) => {
      await registrarBitacora(tx, {
        accion: "CREAR",
        entidad: "EMPRESA",
        entidadId: empresa.id,
        empresaId: empresa.id,
        escenarioId: escenario.id,
        descripcion: `Empresa «${caso.nombre}» cargada con los datos de ejemplo.`,
        datos: caso,
      });
      return registrarCalculo(tx, escenario.id, "INICIAL");
    });
    console.log(`Cargado: ${caso.nombre} (escenario "Base", cálculo: ${registro.estado})`);
  }

  const idCalzados = empresaIdsPorNombre.get(normalizar("Calzados Andinos"));
  if (idCalzados) await crearCaso3(idCalzados);
  const todasEmpresas = Array.from(empresaIdsPorNombre.values());
  if (!idCalzados) {
    throw new Error("No se encontró el id de la empresa «Calzados Andinos».");
  }

  const usuarios: { email: string; nombre: string; rol: Rol; empresaIds: string[] }[] = [
    {
      email: "admin@proyecsales.test",
      nombre: "Administrador",
      rol: "ADMINISTRADOR",
      empresaIds: [],
    },
    {
      email: "analista@proyecsales.test",
      nombre: "Analista",
      rol: "ANALISTA",
      empresaIds: todasEmpresas,
    },
    {
      // Solo Calzados Andinos, para demostrar CP-14 (acceso denegado a otra empresa).
      email: "gerente@proyecsales.test",
      nombre: "Gerente",
      rol: "GERENTE",
      empresaIds: [idCalzados],
    },
  ];

  const passwordHash = await hashContrasena(seedPassword);

  for (const u of usuarios) {
    await prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.upsert({
        where: { email: u.email },
        update: { nombre: u.nombre, rol: u.rol, passwordHash },
        create: { email: u.email, nombre: u.nombre, rol: u.rol, passwordHash },
      });
      await tx.usuarioEmpresa.deleteMany({ where: { usuarioId: usuario.id } });
      if (u.empresaIds.length > 0) {
        await tx.usuarioEmpresa.createMany({
          data: u.empresaIds.map((empresaId) => ({ usuarioId: usuario.id, empresaId })),
        });
      }
    });
    console.log(`Cargado usuario: ${u.email} (${u.rol}, ${u.empresaIds.length} empresa(s) asignada(s))`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
