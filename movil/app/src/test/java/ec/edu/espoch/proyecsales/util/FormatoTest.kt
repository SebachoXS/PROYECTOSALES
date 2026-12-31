package ec.edu.espoch.proyecsales.util

import java.math.BigDecimal
import org.junit.Assert.assertEquals
import org.junit.Test

/** Mismo formato que la web (lib/formato.ts y tests/formato.test.ts). */
class FormatoTest {
  private val e = SEPARADOR_MILES

  @Test
  fun importeDelCaso1ConMilesYMoneda() {
    assertEquals("152${e}262,00 USD", formatearMoneda(BigDecimal("152262.00"), "USD"))
  }

  @Test
  fun importeDesdeElTextoDeLaApi() {
    assertEquals("15${e}210,50 USD", formatearMoneda(decimalDeApi("15210.50"), "USD"))
  }

  @Test
  fun ceroYValoresPequenos() {
    assertEquals("0,00 USD", formatearMoneda(BigDecimal.ZERO, "USD"))
    assertEquals("999", formatearEntero(999))
    assertEquals("1${e}000", formatearEntero(1000))
  }

  @Test
  fun negativosConSignoMenosTipografico() {
    assertEquals("\u22121${e}234,50 USD", formatearMoneda(BigDecimal("-1234.5"), "USD"))
    assertEquals("\u221240", formatearEntero(-40))
  }

  @Test
  fun menosCeroNoLlevaSigno() {
    assertEquals("0,00", formatearDecimal(BigDecimal("-0.001"), 2))
  }

  @Test
  fun redondeoHalfUp() {
    assertEquals("2,35", formatearDecimal(BigDecimal("2.345"), 2))
    assertEquals("2,34", formatearDecimal(BigDecimal("2.3449"), 2))
    assertEquals("0,9907", formatearR2(BigDecimal("0.99065")))
  }

  @Test
  fun unidadesYPorcentajes() {
    assertEquals("3${e}960 pares", formatearUnidades(3960, "pares"))
    assertEquals("12,90 %", formatearPorcentaje(decimalDeApi("12.90")))
    assertEquals("38,45", formatearDosDecimales(decimalDeApi("38.45")))
  }

  @Test
  fun nullSeMuestraNoAplica() {
    assertEquals(NO_APLICA, formatearMoneda(null, "USD"))
    assertEquals(NO_APLICA, formatearPorcentaje(null))
    assertEquals(NO_APLICA, formatearUnidades(null, "pares"))
    assertEquals(NO_APLICA, formatearR2(decimalDeApi(null)))
  }

  @Test
  fun textoQueNoEsNumeroDaNull() {
    assertEquals(null, decimalDeApi("abc"))
    assertEquals(null, decimalDeApi(""))
  }

  @Test
  fun nombreDelPeriodo() {
    assertEquals("Junio", nombrePeriodo(6, "Junio"))
    assertEquals("Período 7", nombrePeriodo(7, null))
    assertEquals("Período 8", nombrePeriodo(8, " "))
  }

  @Test
  fun fechaYHoraDelAvisoSinConexion() {
    // 05/01/2027 23:30 UTC = 18:30 en Ecuador (UTC-5).
    val milisegundos = java.time.Instant.parse("2027-01-05T23:30:00Z").toEpochMilli()
    assertEquals("05/01/2027, 18:30", formatearFechaHora(milisegundos, java.time.ZoneId.of("America/Guayaquil")))
  }
}
