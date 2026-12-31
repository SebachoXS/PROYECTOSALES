// Casos compartidos de las pruebas (PARTE C.2 de SPRINT2_EJECUCION.md).
import type { LineaEntrada } from "@/lib/calculo";

/** Caso 1 – Calzados Andinos (n = 5, h = 3). */
export const CASO_1 = {
  unidades: [850, 920, 980, 1080, 1170],
  horizonte: 3,
  lineas: [
    { id: "damas", nombre: "Damas", participacion: "45", precio: "38" },
    { id: "caballeros", nombre: "Caballeros", participacion: "35", precio: "45" },
    { id: "ninos", nombre: "Niños", participacion: "20", precio: "28" },
  ] satisfies LineaEntrada[],
};

/** Caso 2 – Empresa Ficticia (n = 6, h = 4). */
export const CASO_2 = {
  unidades: [210, 230, 228, 255, 270, 281],
  horizonte: 4,
  lineas: [
    { id: "a", nombre: "A", participacion: "40", precio: "12.50" },
    { id: "b", nombre: "B", participacion: "30", precio: "8.00" },
    { id: "c", nombre: "C", participacion: "20", precio: "20.00" },
    { id: "d", nombre: "D", participacion: "10", precio: "5.75" },
  ] satisfies LineaEntrada[],
};

/** Caso 3 – caso 1 con subcategorías en Damas (HU-23). */
export const CASO_3 = {
  ...CASO_1,
  lineas: CASO_1.lineas.map((linea) =>
    linea.id === "damas"
      ? {
          ...linea,
          subcategorias: [
            { id: "botas", nombre: "Botas", participacion: "30", precio: "55" },
            { id: "casual", nombre: "Casual", participacion: "50", precio: "35" },
            { id: "sandalias", nombre: "Sandalias", participacion: "20", precio: "25" },
          ],
        }
      : linea,
  ) satisfies LineaEntrada[],
};
