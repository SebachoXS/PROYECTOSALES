package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.detalle.DetalleViewModel
import ec.edu.espoch.proyecsales.ui.detalle.ValorMostrado
import ec.edu.espoch.proyecsales.ui.detalle.VistaDetalle
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

/** Detalle con las respuestas reales de los casos 1 y 3 (valores de C.5). */
class DetalleViewModelTest {
  @get:Rule val main = ReglaMainDispatcher()

  private val falsas = ConsultasFalsas()

  private fun leer(archivo: String): PresupuestoDto =
    JsonApi.decodeFromString(
      PresupuestoDto.serializer(),
      requireNotNull(javaClass.classLoader?.getResource("api/$archivo")).readText(),
    )

  private fun vistaCon(presupuesto: PresupuestoDto, periodo: Int? = null): VistaDetalle {
    falsas.presupuesto = Resultado.Exito(presupuesto, 0)
    val vm = DetalleViewModel(falsas, "id-4")
    vm.elegirPeriodo(periodo)
    return (vm.estado.value as EstadoConsulta.Contenido).datos
  }

  @Test
  fun totalComoOpcionInicialConLosTotalesDeLaApi() {
    val vista = vistaCon(leer("caso1-presupuesto.json"))

    assertNull(vista.periodoX)
    // Sin etiqueta en la API se muestra "Período X".
    assertEquals(listOf("Total", "Período 6", "Período 7", "Período 8"), vista.opciones.map { it.nombre })
    assertEquals("Total del presupuesto", vista.tituloTotal)
    assertEquals(ValorMostrado(3960, "152262.00"), vista.total)
    assertEquals(listOf("Damas", "Caballeros", "Niños"), vista.lineas.map { it.nombre })
    assertEquals("38.00", vista.lineas.first().precio)
    assertTrue(vista.controles.all { it.cuadra })
    assertFalse(vista.periodoNoValido)
  }

  @Test
  fun unPeriodo() {
    val vista = vistaCon(leer("caso1-presupuesto.json"), periodo = 6)

    assertEquals(6, vista.periodoX)
    assertEquals("Período 6", vista.tituloTotal)
    assertEquals(ValorMostrado(1240, "47678.00"), vista.total)
    assertEquals(ValorMostrado(558, "21204.00"), vista.lineas.first { it.nombre == "Damas" }.valor)
  }

  @Test
  fun caso3ConSubcategoriasSinPrecioDeLaLinea() {
    val vista = vistaCon(leer("caso3-presupuesto.json"), periodo = 6)

    val damas = vista.lineas.first { it.nombre == "Damas" }
    assertNull("Con subcategorías el precio de la línea no se muestra", damas.precio)
    assertEquals(ValorMostrado(558, "21750.00"), damas.valor)
    assertEquals(listOf("Botas", "Casual", "Sandalias"), damas.subcategorias.map { it.nombre })
    assertEquals(listOf(167L, 279L, 112L), damas.subcategorias.map { it.valor.unidades })
    assertEquals(ValorMostrado(1240, "48224.00"), vista.total)
  }

  @Test
  fun periodoConProyeccionNegativa() {
    val base = leer("caso1-presupuesto.json")
    val conNegativo =
      base.copy(
        lineas =
          base.lineas.map { linea ->
            linea.copy(periodos = linea.periodos.map { if (it.x == 8) it.copy(unidades = null, ventas = null) else it })
          },
        totalesPorPeriodo = base.totalesPorPeriodo.map { if (it.x == 8) it.copy(unidades = null, ventas = null) else it },
      )

    val vista = vistaCon(conNegativo, periodo = 8)

    assertTrue(vista.periodoNoValido)
    assertFalse(vista.total.valido)
    assertTrue(vista.lineas.none { it.valor.valido })
  }

  @Test
  fun actualizarConservaElPeriodoElegido() {
    falsas.presupuesto = Resultado.Exito(leer("caso1-presupuesto.json"), 0)
    val vm = DetalleViewModel(falsas, "id-4")
    vm.elegirPeriodo(7)

    vm.actualizar()

    assertEquals(7, (vm.estado.value as EstadoConsulta.Contenido).datos.periodoX)
    assertEquals(listOf("presupuesto:id-4", "presupuesto:id-4"), falsas.consultadas)
  }

  @Test
  fun errorDelServidor() {
    falsas.presupuesto = ERROR_SERVIDOR

    assertEquals(EstadoConsulta.Error(ERROR_SERVIDOR), DetalleViewModel(falsas, "id-4").estado.value)
  }
}
