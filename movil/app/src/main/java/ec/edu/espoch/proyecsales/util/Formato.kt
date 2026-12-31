package ec.edu.espoch.proyecsales.util

import java.math.BigDecimal
import java.math.RoundingMode
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/*
 * Formato de números igual al de la web (lib/formato.ts): coma decimal, espacio fino
 * (U+202F) como separador de miles, signo menos tipográfico y redondeo HALF_UP.
 * Los importes llegan de la API como texto y se manejan con BigDecimal, nunca con
 * Double ni Float (B.2).
 */

/** Separador de miles: espacio fino que no corta línea (U+202F). */
const val SEPARADOR_MILES = '\u202F'

/** Signo menos tipográfico (U+2212). */
private const val MENOS = '\u2212'

/** Texto para valores que no se pueden calcular (null en la API). */
const val NO_APLICA = "No aplica"

/** Texto para los períodos no válidos (proyección negativa). */
const val SIN_VALOR = "—"

/** Convierte un importe de la API ("152262.00") a BigDecimal; null si falta o no es un número. */
fun decimalDeApi(texto: String?): BigDecimal? = texto?.trim()?.toBigDecimalOrNull()

/** Número con coma decimal y separador de miles: 152262 → "152 262,00" (con 2 decimales). */
fun formatearDecimal(valor: BigDecimal, decimales: Int): String {
  val redondeado = valor.setScale(decimales, RoundingMode.HALF_UP)
  val texto = redondeado.abs().toPlainString()
  val entero = texto.substringBefore('.')
  val fraccion = if (texto.contains('.')) texto.substringAfter('.') else ""
  val conMiles = agruparMiles(entero)
  val signo = if (redondeado.signum() < 0) MENOS.toString() else ""
  return signo + conMiles + if (fraccion.isNotEmpty()) ",$fraccion" else ""
}

private fun agruparMiles(entero: String): String {
  val grupos = entero.reversed().chunked(3).joinToString(SEPARADOR_MILES.toString())
  return grupos.reversed()
}

/** Entero con separador de miles: 3960 → "3 960". */
fun formatearEntero(valor: Long): String = formatearDecimal(BigDecimal.valueOf(valor), 0)

/** Importe con 2 decimales y la moneda después: "152 262,00 USD". null → "No aplica". */
fun formatearMoneda(valor: BigDecimal?, moneda: String): String =
  if (valor == null) NO_APLICA else "${formatearDecimal(valor, 2)} $moneda"

/** Unidades con su nombre: "3 960 pares". null → "No aplica". */
fun formatearUnidades(valor: Long?, unidad: String): String =
  if (valor == null) NO_APLICA else "${formatearEntero(valor)} $unidad"

/** Porcentaje con 2 decimales: "12,90 %". null → "No aplica". */
fun formatearPorcentaje(valor: BigDecimal?): String =
  if (valor == null) NO_APLICA else "${formatearDecimal(valor, 2)} %"

/** Valor con 2 decimales sin moneda (precio promedio): "38,45". null → "No aplica". */
fun formatearDosDecimales(valor: BigDecimal?): String =
  if (valor == null) NO_APLICA else formatearDecimal(valor, 2)

/** R² con 4 decimales (B.1): "0,9907". null → "No aplica". */
fun formatearR2(valor: BigDecimal?): String =
  if (valor == null) NO_APLICA else formatearDecimal(valor, 4)

/** Nombre de un período proyectado: la etiqueta de la API ("Junio") o "Período 7" si falta (C.2). */
fun nombrePeriodo(x: Int, etiqueta: String?): String =
  etiqueta?.takeIf { it.isNotBlank() } ?: "Período $x"

private val FECHA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy, HH:mm")

/** "05/01/2027, 18:30" en la zona del teléfono (aviso de datos guardados, HU-22). */
fun formatearFechaHora(milisegundos: Long, zona: ZoneId = ZoneId.systemDefault()): String =
  FECHA_HORA.format(Instant.ofEpochMilli(milisegundos).atZone(zona))
