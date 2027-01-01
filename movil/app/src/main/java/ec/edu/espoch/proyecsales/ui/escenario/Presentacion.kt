package ec.edu.espoch.proyecsales.ui.escenario

import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearDecimal
import ec.edu.espoch.proyecsales.util.formatearEntero
import java.math.BigDecimal
import java.math.RoundingMode
import kotlin.math.abs

/*
 * Textos y comparaciones de las pestañas del escenario (UI-03).
 * La app no recalcula el presupuesto: todo sale de la API. Las comparaciones son restas
 * simples entre cifras que ya envía la API (pedido del equipo), por ejemplo "70 más que en
 * junio". La tendencia de un período es Y = a + bX con los coeficientes de la API.
 */

private val MESES =
  setOf(
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "setiembre", "octubre", "noviembre", "diciembre",
  )

/** Etiqueta dentro de una frase: los meses van en minúscula ("en julio"); lo demás, igual. */
fun enFrase(etiqueta: String): String =
  if (etiqueta.lowercase() in MESES) etiqueta.lowercase() else etiqueta

/** Diferencia entre un período y el anterior: `cantidad` = actual − anterior. */
data class Diferencia(val cantidad: Long, val respecto: String)

/**
 * Diferencia del punto `indice` con el anterior de la lista (etiqueta, unidades).
 * null si es el primero o si alguno no tiene valor (período no válido).
 */
fun diferenciaConAnterior(puntos: List<Pair<String, Long?>>, indice: Int): Diferencia? {
  if (indice <= 0 || indice >= puntos.size) return null
  val actual = puntos[indice].second ?: return null
  val (etiquetaAnterior, anterior) = puntos[indice - 1]
  return Diferencia(actual - (anterior ?: return null), etiquetaAnterior)
}

/** "↑ 70 más que en junio", "↓ 20 menos que en junio" o "Igual que en junio". */
fun textoDiferencia(diferencia: Diferencia): String {
  val respecto = enFrase(diferencia.respecto)
  val cantidad = formatearEntero(abs(diferencia.cantidad))
  return when {
    diferencia.cantidad > 0 -> "↑ $cantidad más que en $respecto"
    diferencia.cantidad < 0 -> "↓ $cantidad menos que en $respecto"
    else -> "Igual que en $respecto"
  }
}

/** Encabezado del total: "De julio a septiembre se espera vender". */
fun textoRango(primero: String?, ultimo: String?): String =
  when {
    primero == null || ultimo == null -> "En total se espera vender"
    primero == ultimo -> "En ${enFrase(primero)} se espera vender"
    else -> "De ${enFrase(primero)} a ${enFrase(ultimo)} se espera vender"
  }

/** Participación de la API ("45.00") sin ceros de más: "45 %", "12,5 %". */
fun textoParticipacion(participacion: String): String {
  val valor = decimalDeApi(participacion)?.stripTrailingZeros() ?: return participacion
  val decimales = valor.scale().coerceAtLeast(0)
  return "${formatearDecimal(valor, decimales)} %"
}

/** Venta real frente a lo que marcaba la tendencia en ese período. */
data class ComparacionTendencia(val real: Long, val tendencia: Long) {
  /** real − tendencia. */
  val diferencia: Long
    get() = real - tendencia
}

/** Tendencia en X = a + bX (coeficientes de la API), redondeada como la web (HALF_UP). */
fun comparacionTendencia(a: String, b: String, x: Int, real: Long): ComparacionTendencia? {
  val coeficienteA = decimalDeApi(a) ?: return null
  val coeficienteB = decimalDeApi(b) ?: return null
  val tendencia = coeficienteA.add(coeficienteB.multiply(BigDecimal.valueOf(x.toLong())))
  return ComparacionTendencia(real, tendencia.setScale(0, RoundingMode.HALF_UP).toLong())
}

/** "20 menos", "20 más" o "Igual" que la tendencia. */
fun textoComparacion(comparacion: ComparacionTendencia): String {
  val cantidad = formatearEntero(abs(comparacion.diferencia))
  return when {
    comparacion.diferencia > 0 -> "$cantidad más"
    comparacion.diferencia < 0 -> "$cantidad menos"
    else -> "Igual"
  }
}

/** "5 meses", "1 trimestre"… según el tipo de período del escenario. */
fun cantidadPeriodos(tipoPeriodo: String, cantidad: Int): String {
  val (singular, plural) =
    when (tipoPeriodo) {
      "SEMANAL" -> "semana" to "semanas"
      "MENSUAL" -> "mes" to "meses"
      "TRIMESTRAL" -> "trimestre" to "trimestres"
      "ANUAL" -> "año" to "años"
      else -> "período" to "períodos"
    }
  return "$cantidad ${if (cantidad == 1) singular else plural}"
}

/** Textos de la pestaña Confiabilidad según la clasificación de la API (C.1). */
data class TextosConfiabilidad(
  val nivel: String,
  val ayuda: String,
  val pregunta: String,
  val razon: String,
  val detalleRazon: String,
)

fun textosConfiabilidad(confiabilidad: String?): TextosConfiabilidad =
  when (confiabilidad) {
    "ALTA" ->
      TextosConfiabilidad(
        nivel = "Alta",
        ayuda = "Buena guía para planificar.",
        pregunta = "¿Por qué es alta?",
        razon = "Las ventas van casi sobre la línea",
        detalleRazon = "Un R² de 0,90 o más es confiabilidad alta.",
      )
    "MEDIA" ->
      TextosConfiabilidad(
        nivel = "Media",
        ayuda = "Úsala con cuidado y revisa los datos.",
        pregunta = "¿Por qué es media?",
        razon = "Las ventas se alejan algo de la línea",
        detalleRazon = "Un R² entre 0,70 y 0,90 es confiabilidad media.",
      )
    "BAJA" ->
      TextosConfiabilidad(
        nivel = "Baja",
        ayuda = "Revisa las ventas históricas antes de usarla.",
        pregunta = "¿Por qué es baja?",
        razon = "Las ventas se alejan mucho de la línea",
        detalleRazon = "Un R² menor a 0,70 es confiabilidad baja.",
      )
    else ->
      TextosConfiabilidad(
        nivel = "No aplica",
        ayuda = "No se puede medir el ajuste de estas ventas.",
        pregunta = "¿Por qué no aplica?",
        razon = "Las ventas históricas no varían",
        detalleRazon = "Si todas las ventas son iguales, el R² no se puede calcular.",
      )
  }

/** Fracción de cada valor sobre la suma (solo para dibujar la dona). */
fun fracciones(valores: List<Long>): List<Float> {
  val total = valores.filter { it > 0 }.sum()
  if (total <= 0L) return valores.map { 0f }
  return valores.map { if (it > 0) it.toFloat() / total else 0f }
}

/** Etiqueta corta para ejes angostos: "Septiembre" → "Sep", "Período 7" → "P7". */
fun abreviar(etiqueta: String): String =
  when {
    etiqueta.lowercase() in MESES -> etiqueta.take(3).replaceFirstChar { it.uppercase() }
    etiqueta.startsWith("Período ") -> "P" + etiqueta.removePrefix("Período ")
    else -> etiqueta.take(4)
  }
