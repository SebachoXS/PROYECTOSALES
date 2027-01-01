package ec.edu.espoch.proyecsales.ui.grafico

import ec.edu.espoch.proyecsales.datos.api.EscenarioInfoDto
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearR2
import ec.edu.espoch.proyecsales.util.nombrePeriodo
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/*
 * Datos y escalas del gráfico de tendencia (HU-21), separados del dibujo para probarlos.
 * La app no calcula la proyección: los puntos son los que envía la API. Los coeficientes
 * solo se usan para trazar la recta. Este es el único lugar de la app que usa Float (B.2),
 * y solo para dibujar.
 */

/** Venta real de un período anterior. */
data class PuntoHistorico(val x: Int, val etiqueta: String, val unidades: Long)

/** Fila de la tabla de valores: `cambio` es la resta con la fila anterior (null si falta alguna). */
data class FilaValor(val periodo: String, val proyeccion: Boolean, val unidades: Long?, val cambio: Long?)

/** Filas de la tabla: primero lo vendido y luego lo proyectado, cada una con su cambio. */
fun filasValores(vista: VistaGrafico): List<FilaValor> {
  val filas =
    vista.historicos.map { FilaValor(it.etiqueta, false, it.unidades, null) } +
      vista.proyectados.map { FilaValor(it.etiqueta, true, it.unidades.takeIf { _ -> it.valida }, null) }
  return filas.mapIndexed { i, fila ->
    val anterior = filas.getOrNull(i - 1)?.unidades
    fila.copy(cambio = if (fila.unidades != null && anterior != null) fila.unidades - anterior else null)
  }
}

/** "+170", "−400", "0"; "—" si no hay cambio. */
fun textoCambio(cambio: Long?): String =
  when {
    cambio == null -> "—"
    cambio > 0 -> "+${ec.edu.espoch.proyecsales.util.formatearEntero(cambio)}"
    cambio < 0 -> "−${ec.edu.espoch.proyecsales.util.formatearEntero(-cambio)}"
    else -> "0"
  }

/** Período proyectado; `valida` es false si la proyección es negativa. */
data class PuntoProyectado(val x: Int, val etiqueta: String, val unidades: Long, val valida: Boolean)

/** Todo lo que pinta la pantalla Gráfico. `historicos` vacío: la API no los envió. */
data class VistaGrafico(
  val escenario: EscenarioInfoDto,
  val ecuacion: String,
  val r2: String?,
  val confiabilidad: String?,
  val advertencias: List<String>,
  val historicos: List<PuntoHistorico>,
  val proyectados: List<PuntoProyectado>,
  /** Coeficientes de la recta Y = a + bX, solo para dibujarla. */
  val a: Float,
  val b: Float,
  /** Los mismos coeficientes en texto exacto ("760.00"), para comparar con la tendencia. */
  val coeficienteA: String = "0",
  val coeficienteB: String = "0",
) {
  val tieneHistoricos: Boolean
    get() = historicos.isNotEmpty()

  /** Último X del eje: históricos y proyección. */
  val xMaximo: Int
    get() = max(historicos.maxOfOrNull { it.x } ?: 0, proyectados.maxOfOrNull { it.x } ?: 0)
}

/** Arma la vista con la respuesta de la API; las etiquetas faltantes quedan "Período X" (C.2). */
fun vistaGrafico(proyeccion: ProyeccionDto): VistaGrafico =
  VistaGrafico(
    escenario = proyeccion.escenario,
    ecuacion = proyeccion.ecuacion,
    r2 = proyeccion.r2,
    confiabilidad = proyeccion.confiabilidad,
    advertencias = proyeccion.advertencias,
    historicos =
      proyeccion.historicos.orEmpty().sortedBy { it.x }.map {
        PuntoHistorico(it.x, nombrePeriodo(it.x, it.etiqueta), it.unidades)
      },
    proyectados =
      proyeccion.periodos.sortedBy { it.x }.map {
        PuntoProyectado(it.x, nombrePeriodo(it.x, it.etiqueta), it.unidades, it.valida)
      },
    a = decimalDeApi(proyeccion.coeficientes.a)?.toFloat() ?: 0f,
    b = decimalDeApi(proyeccion.coeficientes.b)?.toFloat() ?: 0f,
    coeficienteA = proyeccion.coeficientes.a,
    coeficienteB = proyeccion.coeficientes.b,
  )

/** Valor de la recta en X (para dibujar). */
fun VistaGrafico.recta(x: Int): Float = a + b * x

/** Eje Y: de `minimo` a `maximo` en pasos "redondos"; las marcas son enteros (unidades). */
data class EscalaY(val minimo: Long, val maximo: Long, val paso: Long) {
  val marcas: List<Long>
    get() = generateSequence(minimo) { it + paso }.takeWhile { it <= maximo }.toList()
}

/** Paso "redondo" (1, 2 o 5 × 10^k, mínimo 1) para unas 5 marcas, igual que la web. */
fun pasoRedondo(rango: Double): Long {
  val bruto = rango / 5
  if (bruto <= 1.0) return 1
  val potencia = 10.0.pow(floor(log10(bruto)))
  val base = bruto / potencia
  val factor =
    when {
      base <= 1 -> 1
      base <= 2 -> 2
      base <= 5 -> 5
      else -> 10
    }
  return (factor * potencia).toLong()
}

/**
 * Escala del eje Y para los valores dados: empieza en 0 (o más abajo si hay negativos)
 * y deja un 4 % de aire sobre el máximo, como la web.
 */
fun escalaY(valores: List<Float>): EscalaY {
  val minimoDato = min(0f, valores.minOrNull() ?: 0f).toDouble()
  val maximoDato = max(1f, valores.maxOrNull() ?: 1f).toDouble()
  val paso = pasoRedondo(maximoDato - minimoDato)
  val minimo = floor(minimoDato / paso).toLong() * paso
  val maximo = max(ceil(maximoDato * 1.04 / paso).toLong() * paso, minimo + paso)
  return EscalaY(minimo, maximo, paso)
}

/** Escala del gráfico: todos los valores que se dibujan, incluida la recta en sus extremos. */
fun VistaGrafico.escala(): EscalaY =
  escalaY(
    historicos.map { it.unidades.toFloat() } +
      proyectados.map { it.unidades.toFloat() } +
      listOf(recta(1), recta(xMaximo))
  )

/**
 * Convierte valores del gráfico a posiciones en el lienzo (en píxeles).
 * Cada período ocupa una franja del mismo ancho y su punto va en el centro.
 */
class Lienzo(
  private val izquierda: Float,
  private val arriba: Float,
  val ancho: Float,
  val alto: Float,
  private val xMaximo: Int,
  private val escala: EscalaY,
) {
  /** Ancho de la franja de un período. */
  val anchoPeriodo: Float
    get() = if (xMaximo > 0) ancho / xMaximo else ancho

  /** Centro horizontal del período X (acepta medios, p. ej. 5,5 para el divisor). */
  fun x(periodo: Float): Float = izquierda + (periodo - 0.5f) * anchoPeriodo

  fun x(periodo: Int): Float = x(periodo.toFloat())

  /** Posición vertical de un valor: el mínimo de la escala abajo y el máximo arriba. */
  fun y(valor: Float): Float {
    val rango = (escala.maximo - escala.minimo).toFloat()
    return arriba + (1f - (valor - escala.minimo) / rango) * alto
  }

  val izquierdaArea: Float
    get() = izquierda

  val arribaArea: Float
    get() = arriba

  val abajoArea: Float
    get() = arriba + alto
}

/**
 * Cada cuántos períodos se escribe la etiqueta del eje X para que no se encimen:
 * 1 = todas, 2 = una sí y una no… `anchoEtiqueta` es el de la etiqueta más larga.
 */
fun saltoEtiquetas(anchoPeriodo: Float, anchoEtiqueta: Float, separacion: Float = 8f): Int {
  if (anchoPeriodo <= 0f) return 1
  return max(1, ceil((anchoEtiqueta + separacion) / anchoPeriodo).toInt())
}

/** Nombre del eje X según el tipo de período del escenario. */
fun tituloEjeX(tipoPeriodo: String): String =
  when (tipoPeriodo) {
    "SEMANAL" -> "Semana"
    "MENSUAL" -> "Mes"
    "TRIMESTRAL" -> "Trimestre"
    "ANUAL" -> "Año"
    else -> "Período"
  }

/** Texto para lectores de pantalla: resume lo que muestra el gráfico (TalkBack). */
fun descripcionGrafico(vista: VistaGrafico): String {
  val unidad = vista.escenario.unidadMedida
  val partes = mutableListOf("Gráfico de tendencia de ${vista.escenario.nombre}.")
  vista.historicos.takeIf { it.isNotEmpty() }?.let { h ->
    partes +=
      "Ventas históricas de ${h.size} períodos, de ${h.first().etiqueta} a ${h.last().etiqueta}: " +
        "de ${formatearEntero(h.first().unidades)} a ${formatearEntero(h.last().unidades)} $unidad."
  }
  vista.proyectados.takeIf { it.isNotEmpty() }?.let { p ->
    partes +=
      "Proyección de ${p.size} períodos, de ${p.first().etiqueta} a ${p.last().etiqueta}: " +
        "de ${formatearEntero(p.first().unidades)} a ${formatearEntero(p.last().unidades)} $unidad."
    val noValidas = p.count { !it.valida }
    if (noValidas > 0) partes += "$noValidas períodos con proyección negativa."
  }
  partes += "Ecuación ${vista.ecuacion}. R² ${formatearR2(decimalDeApi(vista.r2))}."
  return partes.joinToString(" ")
}
