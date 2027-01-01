import type Decimal from "decimal.js";

export type Confiabilidad = "ALTA" | "MEDIA" | "BAJA";
export type Ajuste = { r2: Decimal; confiabilidad: Confiabilidad };

/** Sumatorias del método de mínimos cuadrados. */
export type Sumatorias = {
  n: Decimal;
  sumX: Decimal;
  sumY: Decimal;
  sumX2: Decimal;
  sumXY: Decimal;
};

/** Coeficientes de la recta Y = a + bX, con precisión completa (sin redondear). */
export type Coeficientes = {
  sumatorias: Sumatorias;
  a: Decimal;
  b: Decimal;
};

/** Un período proyectado. */
export type PeriodoProyectado = {
  /** Número de período y X de la ecuación (n+1 … n+h). */
  x: number;
  /** X en el método de pares e impares (comprobación). */
  xCentrada: number;
  /** Nombre del período (p. ej. "Junio"); si falta se muestra "Período X". */
  etiqueta?: string;
  /** a + b·X sin redondear. */
  valorExacto: Decimal;
  /** valorExacto redondeado HALF_UP a entero. */
  unidades: Decimal;
  /** false si las unidades son negativas: no entra al total. */
  valida: boolean;
};

/** Resultado de la proyección de h períodos. */
export type Proyeccion = {
  periodos: PeriodoProyectado[];
  /** Suma de las unidades redondeadas de los períodos válidos. */
  total: Decimal;
  advertencias: string[];
};

// ---------------------------------------------------------------------------
// Presupuesto (Sprint 2, PARTE C.3 de SPRINT2_EJECUCION.md)
// ---------------------------------------------------------------------------

/** Número que el motor acepta: number, texto o Decimal (incluido el de Prisma vía aDecimal). */
export type ValorNumerico = Decimal.Value;

// Supuesto: los id son texto porque la base usa cuid() (C.3 los escribe como number).
export type SubcategoriaEntrada = {
  id: string;
  nombre: string;
  participacion: ValorNumerico;
  precio: ValorNumerico;
};

/** Línea de producto de primer nivel, en el orden en que se reparte (la última recibe el remanente). */
export type LineaEntrada = {
  id: string;
  nombre: string;
  participacion: ValorNumerico;
  precio: ValorNumerico;
  subcategorias?: SubcategoriaEntrada[];
};

/** Celda de un período. null = período no válido (proyección negativa): no se distribuye ni se valora. */
export type CeldaPeriodo = { x: number; unidades: Decimal | null; ventas: Decimal | null };

export type DetalleItem = {
  id: string;
  nombre: string;
  participacion: Decimal;
  precio: Decimal;
  periodos: CeldaPeriodo[];
  totalUnidades: Decimal;
  totalVentas: Decimal;
};

/** Línea con su detalle; subcategorias es [] si no tiene. */
export type DetalleLinea = DetalleItem & { subcategorias: DetalleItem[] };

export type ControlCuadre = { nombre: string; cuadra: boolean; esperado: Decimal; obtenido: Decimal };

export type Presupuesto = {
  lineas: DetalleLinea[];
  totalesPorPeriodo: CeldaPeriodo[];
  totalUnidades: Decimal;
  totalVentas: Decimal;
  controles: ControlCuadre[];
};

export type Resumen = {
  totalUnidades: Decimal;
  totalVentas: Decimal;
  precioPromedio: Decimal | null;
  crecimiento: Decimal | null;
  lineaLider: { id: string; nombre: string; ventas: Decimal } | null;
  /** true si todos los controles cuadran. */
  cuadra: boolean;
};

/** Motivo por el que no se puede calcular. */
export type MotivoBloqueo = {
  codigo:
    | "HISTORICOS_INVALIDOS"
    | "PARTICIPACION_INVALIDA"
    | "SUBCATEGORIAS_INCOMPLETAS"
    | "REMANENTE_NEGATIVO";
  mensaje: string;
};
