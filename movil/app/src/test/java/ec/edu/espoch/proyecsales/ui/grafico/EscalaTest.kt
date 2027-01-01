package ec.edu.espoch.proyecsales.ui.grafico

import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.datos.api.PeriodoProyeccionDto
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.util.formatearEntero
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class EscalaTest {
  private val caso1: ProyeccionDto =
    JsonApi.decodeFromString(
      ProyeccionDto.serializer(),
      requireNotNull(javaClass.classLoader?.getResource("api/caso1-proyeccion-r2.json")).readText(),
    )

  @Test
  fun pasoRedondoComoLaWeb() {
    assertEquals(500L, pasoRedondo(1400.0))
    assertEquals(200L, pasoRedondo(1000.0))
    assertEquals(20L, pasoRedondo(100.0))
    assertEquals(1L, pasoRedondo(3.0))
  }

  @Test
  fun escalaDelCaso1EmpiezaEnCeroConPasosDe500() {
    val escala = vistaGrafico(caso1).escala()

    assertEquals(EscalaY(0, 1500, 500), escala)
    assertEquals(listOf(0L, 500L, 1000L, 1500L), escala.marcas)
  }

  @Test
  fun escalaConNegativosBajaDeCero() {
    val escala = escalaY(listOf(-120f, 300f))

    assertEquals(EscalaY(-200, 400, 100), escala)
    assertEquals(-200L, escala.marcas.first())
  }

  @Test
  fun escalaConTodoEnCeroNoSeRompe() {
    val escala = escalaY(listOf(0f, 0f))

    assertTrue(escala.maximo > escala.minimo)
    assertEquals(0L, escala.minimo)
  }

  @Test
  fun lienzoConviertePeriodosYValoresAPosiciones() {
    val lienzo = Lienzo(izquierda = 50f, arriba = 10f, ancho = 800f, alto = 300f, xMaximo = 8, escala = EscalaY(0, 1500, 500))

    assertEquals(100f, lienzo.anchoPeriodo, 0.001f)
    assertEquals(100f, lienzo.x(1), 0.001f)
    assertEquals(800f, lienzo.x(8), 0.001f)
    assertEquals(550f, lienzo.x(5.5f), 0.001f) // divisor entre históricos y proyección
    assertEquals(310f, lienzo.y(0f), 0.001f)
    assertEquals(10f, lienzo.y(1500f), 0.001f)
    assertEquals(160f, lienzo.y(750f), 0.001f)
  }

  @Test
  fun saltoDeEtiquetasSegunElEspacio() {
    assertEquals(1, saltoEtiquetas(anchoPeriodo = 100f, anchoEtiqueta = 60f, separacion = 8f))
    assertEquals(2, saltoEtiquetas(anchoPeriodo = 40f, anchoEtiqueta = 60f, separacion = 8f))
    assertEquals(4, saltoEtiquetas(anchoPeriodo = 20f, anchoEtiqueta = 60f, separacion = 8f))
    assertEquals(1, saltoEtiquetas(anchoPeriodo = 0f, anchoEtiqueta = 60f))
  }

  @Test
  fun vistaDelCaso1ConHistoricosEtiquetasYRecta() {
    val vista = vistaGrafico(caso1)

    assertTrue(vista.tieneHistoricos)
    assertEquals(listOf("Febrero", "Marzo", "Abril", "Mayo", "Junio"), vista.historicos.map { it.etiqueta })
    assertEquals(listOf(850L, 920L, 980L, 1080L, 1170L), vista.historicos.map { it.unidades })
    assertEquals(listOf("Julio", "Agosto", "Septiembre"), vista.proyectados.map { it.etiqueta })
    assertEquals(listOf(1240L, 1320L, 1400L), vista.proyectados.map { it.unidades })
    assertEquals(8, vista.xMaximo)
    assertEquals(840f, vista.recta(1), 0.001f)
    assertEquals(1400f, vista.recta(8), 0.001f)
    assertEquals("0.9907", vista.r2)
  }

  @Test
  fun sinHistoricosNiEtiquetas() {
    val vista =
      vistaGrafico(
        caso1.copy(historicos = null, periodos = listOf(PeriodoProyeccionDto(x = 7, unidades = -20, valida = false)))
      )

    assertFalse(vista.tieneHistoricos)
    assertEquals("Período 7", vista.proyectados.single().etiqueta)
    assertFalse(vista.proyectados.single().valida)
  }

  @Test
  fun descripcionParaLectoresDePantalla() {
    val texto = descripcionGrafico(vistaGrafico(caso1))

    assertTrue(texto.startsWith("Gráfico de tendencia de Caso 1 - Sprint Review."))
    assertTrue(
      texto.contains(
        "Ventas históricas de 5 períodos, de Febrero a Junio: de 850 a ${formatearEntero(1170)} pares."
      )
    )
    assertTrue(
      texto.contains(
        "Proyección de 3 períodos, de Julio a Septiembre: de ${formatearEntero(1240)} a ${formatearEntero(1400)} pares."
      )
    )
    assertTrue(texto.endsWith("Ecuación Y = 760 + 80X. R² 0,9907."))
  }

  @Test
  fun tituloDelEjeXSegunElTipoDePeriodo() {
    assertEquals("Mes", tituloEjeX("MENSUAL"))
    assertEquals("Trimestre", tituloEjeX("TRIMESTRAL"))
    assertEquals("Período", tituloEjeX("OTRO"))
  }

  @Test
  fun tablaDeValoresConElCambioFrenteAlAnterior() {
    val vista = vistaGrafico(Ejemplo.proyeccionCaso1)
    val filas = filasValores(vista)
    assertEquals(vista.historicos.size + vista.proyectados.size, filas.size)
    assertEquals(null, filas.first().cambio) // la primera no tiene anterior
    assertEquals(false, filas.first().proyeccion)
    assertEquals(true, filas.last().proyeccion)
    filas.zipWithNext().forEach { (antes, despues) ->
      assertEquals(despues.unidades!! - antes.unidades!!, despues.cambio)
    }
  }

  @Test
  fun textoDelCambio() {
    assertEquals("+170", textoCambio(170))
    assertEquals("−400", textoCambio(-400))
    assertEquals("0", textoCambio(0))
    assertEquals("—", textoCambio(null))
  }
}
