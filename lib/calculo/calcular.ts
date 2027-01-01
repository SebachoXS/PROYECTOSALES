import type Decimal from "decimal.js";
import type { TipoCoeficientes } from "@/lib/constantes";
import { validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import { D } from "./decimal";
import { calcularCoeficientes, ecuacionTexto } from "./minimosCuadrados";
import { construirPresupuesto, validarSubcategorias } from "./presupuesto";
import { proyectar } from "./proyeccion";
import { construirResumen } from "./resumen";
import type {
  Ajuste,
  LineaEntrada,
  MotivoBloqueo,
  Presupuesto,
  Proyeccion,
  Resumen,
  Sumatorias,
  ValorNumerico,
} from "./tipos";
import { calcularAjuste } from "./ajuste";

/** Entrada del motor: ventas históricas en orden de X (1..n), horizonte y líneas. */
export type EntradaCalculo = {
  unidades: number[];
  horizonte: number;
  /** Líneas de primer nivel en orden. Si se pasan, las participaciones se toman de aquí. */
  lineas?: LineaEntrada[];
  /** Solo participaciones (compatibilidad con el Sprint 1); no devuelve presupuesto. */
  participaciones?: ValorNumerico[];
  /** Si se pasan, la proyección usa esta recta en vez de la de mínimos cuadrados (HU-11). */
  coeficientesManuales?: { a: ValorNumerico; b: ValorNumerico };
};

export type ResultadoCalculo =
  | { listo: false; motivos: MotivoBloqueo[] }
  | {
      listo: true;
      motivos: [];
      sumatorias: Sumatorias;
      a: Decimal;
      b: Decimal;
      tipoCoeficientes: TipoCoeficientes;
      ecuacion: string;
      /** null si no se puede calcular o si los coeficientes son manuales. */
      ajuste: Ajuste | null;
      proyeccion: Proyeccion;
      /** Solo si se pasaron lineas. */
      presupuesto?: Presupuesto;
      /** Indicadores del presupuesto; solo si se pasaron lineas. */
      resumen?: Resumen;
    };

/**
 * Punto único de cálculo para la web y la API (PARTE B: "una sola fuente").
 * Valida (CP-11, CP-12 y subcategorías al 100 %, todos los motivos a la vez),
 * calcula la recta, proyecta y, si hay líneas, distribuye las unidades (y las
 * de sus subcategorías). Bloquea si algún reparto deja remanente negativo.
 * Función pura, sin base de datos.
 */
export function calcularPresupuesto(entrada: EntradaCalculo): ResultadoCalculo {
  const participaciones = entrada.lineas
    ? entrada.lineas.map((linea) => linea.participacion)
    : (entrada.participaciones ?? []);

  const motivos: MotivoBloqueo[] = [
    ...validarParaCalculo(entrada.unidades).map(
      (mensaje): MotivoBloqueo => ({ codigo: "HISTORICOS_INVALIDOS", mensaje }),
    ),
    ...validarParticipacion(participaciones.map((participacion) => ({ participacion }))).map(
      (mensaje): MotivoBloqueo => ({ codigo: "PARTICIPACION_INVALIDA", mensaje }),
    ),
    ...validarSubcategorias(entrada.lineas ?? []),
  ];
  if (motivos.length > 0) return { listo: false, motivos };

  const calculados = calcularCoeficientes(entrada.unidades);
  const { sumatorias } = calculados;
  const manuales = entrada.coeficientesManuales;
  const a = manuales ? D(manuales.a) : calculados.a;
  const b = manuales ? D(manuales.b) : calculados.b;
  // Supuesto: R² mide el ajuste de la recta calculada, no de una escrita a mano.
  const ajuste = manuales ? null : calcularAjuste(entrada.unidades);
  const proyeccion = proyectar(a, b, entrada.unidades.length, entrada.horizonte);

  // Supuesto: con solo participaciones también se revisa el remanente, con líneas sin nombre ni precio.
  const lineas: LineaEntrada[] =
    entrada.lineas ??
    participaciones.map((participacion, i) => ({ id: String(i + 1), nombre: "", participacion, precio: 0 }));
  const { presupuesto, motivos: motivosReparto } = construirPresupuesto(proyeccion.periodos, lineas);
  if (motivosReparto.length > 0) return { listo: false, motivos: motivosReparto };

  return {
    listo: true,
    motivos: [],
    sumatorias,
    a,
    b,
    tipoCoeficientes: manuales ? "MANUALES" : "CALCULADOS",
    ecuacion: ecuacionTexto(a, b),
    ajuste,
    proyeccion,
    ...(entrada.lineas ? { presupuesto, resumen: construirResumen(presupuesto) } : {}),
  };
}
