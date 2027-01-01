package ec.edu.espoch.proyecsales.ui.escenario

import ec.edu.espoch.proyecsales.ui.resumen.explicacionCrecimiento
import ec.edu.espoch.proyecsales.ui.resumen.textoCrecimiento
import ec.edu.espoch.proyecsales.util.formatearEntero
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PresentacionTest {
  private val caso1 = listOf("Mayo" to 1170L, "Junio" to 1240L, "Julio" to 1320L, "Agosto" to null, "Septiembre" to 1400L)

  @Test
  fun mesesEnMinusculaDentroDeUnaFrase() {
    assertEquals("julio", enFrase("Julio"))
    assertEquals("Período 7", enFrase("Período 7"))
  }

  @Test
  fun diferenciaConElPeriodoAnterior() {
    assertEquals(Diferencia(70, "Mayo"), diferenciaConAnterior(caso1, 1))
    assertNull(diferenciaConAnterior(caso1, 0)) // el primero no tiene anterior
    assertNull(diferenciaConAnterior(caso1, 3)) // período no válido
    assertNull(diferenciaConAnterior(caso1, 4)) // el anterior no es válido
  }

  @Test
  fun textosDeLaDiferencia() {
    assertEquals("↑ 70 más que en mayo", textoDiferencia(Diferencia(70, "Mayo")))
    assertEquals("↓ ${formatearEntero(1200)} menos que en junio", textoDiferencia(Diferencia(-1200, "Junio")))
    assertEquals("Igual que en Período 3", textoDiferencia(Diferencia(0, "Período 3")))
  }

  @Test
  fun rangoDelHorizonte() {
    assertEquals("De julio a septiembre", textoRango("Julio", "Septiembre"))
    assertEquals("En julio", textoRango("Julio", "Julio"))
    assertEquals("En todo el horizonte", textoRango(null, null))
  }

  @Test
  fun participacionSinCerosDeMas() {
    assertEquals("45 %", textoParticipacion("45.00"))
    assertEquals("12,5 %", textoParticipacion("12.50"))
  }

  @Test
  fun comparacionConLaTendenciaDelCaso1() {
    // Y = 760 + 80X: en X = 3 la tendencia marca 1 000; marzo vendió 980.
    val marzo = requireNotNull(comparacionTendencia("760.00", "80.00", 3, 980))
    assertEquals(1000L, marzo.tendencia)
    assertEquals(-20L, marzo.diferencia)
    assertEquals("20 menos", textoComparacion(marzo))
    assertEquals("10 más", textoComparacion(ComparacionTendencia(1010, 1000)))
    assertEquals("Igual", textoComparacion(ComparacionTendencia(1000, 1000)))
    // Redondeo HALF_UP como la web: 949,33 + 11,14 × 2 = 971,61 → 972.
    assertEquals(972L, comparacionTendencia("949.33", "11.14", 2, 972)?.tendencia)
    assertNull(comparacionTendencia("no", "80", 1, 1))
  }

  @Test
  fun cantidadDePeriodos() {
    assertEquals("5 meses", cantidadPeriodos("MENSUAL", 5))
    assertEquals("1 trimestre", cantidadPeriodos("TRIMESTRAL", 1))
    assertEquals("3 años", cantidadPeriodos("ANUAL", 3))
  }

  @Test
  fun textosSegunLaConfiabilidad() {
    assertEquals("Alta", textosConfiabilidad("ALTA").nivel)
    assertEquals("Media", textosConfiabilidad("MEDIA").nivel)
    assertEquals("¿Por qué es baja?", textosConfiabilidad("BAJA").pregunta)
    assertEquals("No aplica", textosConfiabilidad(null).nivel)
  }

  @Test
  fun fraccionesParaLaDona() {
    val partes = fracciones(listOf(1782, 1386, 792))
    listOf(0.45f, 0.35f, 0.2f).forEachIndexed { i, esperada -> assertEquals(esperada, partes[i], 0.001f) }
    assertEquals(listOf(0f, 0f), fracciones(listOf(0, 0)))
  }

  @Test
  fun abreviaturasDelEje() {
    assertEquals("Sep", abreviar("Septiembre"))
    assertEquals("Jul", abreviar("julio"))
    assertEquals("P7", abreviar("Período 7"))
  }

  @Test
  fun crecimientoDelResumen() {
    assertEquals("↑ 12,90 %" to true, textoCrecimiento("12.90"))
    assertEquals("↓ 3,20 %" to false, textoCrecimiento("-3.20"))
    assertNull(textoCrecimiento(null))
    assertEquals("Ventas de octubre frente a julio", explicacionCrecimiento("Julio", "Octubre"))
    assertEquals("Último período frente al primero", explicacionCrecimiento(null, null))
  }
}
