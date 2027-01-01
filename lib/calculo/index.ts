// Punto de entrada del motor de cálculo. Funciones puras, sin base de datos.
export * from "./tipos";
export { D, aDecimal } from "./decimal";
export { coeficientesEntrada } from "./coeficientes";
export { redondearHalfUp } from "./redondeo";
export { calcularAjuste, clasificarR2, advertenciaAjuste } from "./ajuste";
export { repartirConRemanente, type Reparto } from "./distribucion";
export { construirPresupuesto, validarSubcategorias, type FilaProyeccion } from "./presupuesto";
export { calcularPresupuesto, type EntradaCalculo, type ResultadoCalculo } from "./calcular";
export { construirResumen } from "./resumen";
export {
  calcularCoeficientes,
  calcularCoeficientesParesImpares,
  ecuacionAplicada,
  ecuacionTexto,
  interpretacion,
} from "./minimosCuadrados";
export { proyectar, HORIZONTE_MAXIMO, HORIZONTE_MINIMO } from "./proyeccion";
