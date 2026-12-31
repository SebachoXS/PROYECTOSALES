package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.resumen.ResumenViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test

class ResumenViewModelTest {
  @get:Rule val main = ReglaMainDispatcher()

  private val falsas = ConsultasFalsas()

  private val caso1: ResumenDto =
    JsonApi.decodeFromString(
      ResumenDto.serializer(),
      requireNotNull(javaClass.classLoader?.getResource("api/caso1-resumen.json")).readText(),
    )

  @Test
  fun exitoConLosValoresDelCaso1() {
    falsas.resumen = Resultado.Exito(caso1, 7)

    val estado = ResumenViewModel(falsas, "id-4").estado.value

    assertEquals(EstadoConsulta.Contenido(caso1, 7L), estado)
    assertEquals(listOf("resumen:id-4"), falsas.consultadas)
    assertEquals("152262.00", caso1.totalVentas)
  }

  @Test
  fun calculoBloqueadoMuestraLosMotivos() {
    val bloqueado =
      Resultado.Error(TipoError.CALCULO_BLOQUEADO, Mensajes.CALCULO_BLOQUEADO, listOf("Faltan precios de venta"))
    falsas.resumen = bloqueado

    val estado = ResumenViewModel(falsas, "id-4").estado.value

    assertEquals(EstadoConsulta.Error(bloqueado), estado)
    assertEquals(listOf("Faltan precios de venta"), (estado as EstadoConsulta.Error).error.motivos)
  }

  @Test
  fun errorDelServidorYActualizar() {
    falsas.resumen = ERROR_SERVIDOR
    val vm = ResumenViewModel(falsas, "id-4")
    assertEquals(EstadoConsulta.Error(ERROR_SERVIDOR), vm.estado.value)

    falsas.resumen = Resultado.Exito(caso1, 9)
    vm.actualizar()

    assertEquals(EstadoConsulta.Contenido(caso1, 9L), vm.estado.value)
    assertFalse(vm.actualizando.value)
  }
}
