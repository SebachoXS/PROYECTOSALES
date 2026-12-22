// Datos de ejemplo: casos de prueba 1 y 2 del Sprint 1.
// Idempotente: borra las empresas de los casos (con sus escenarios, históricos,
// líneas y cálculos, por onDelete: Cascade), las vuelve a crear y guarda el
// primer cálculo de cada escenario.
import { PrismaClient } from "@prisma/client";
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

async function main() {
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
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
