package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.grafico.GraficoViewModel
import ec.edu.espoch.proyecsales.ui.grafico.vistaGrafico
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test

class GraficoViewModelTest {
  @get:Rule val main = ReglaMainDispatcher()

  private val falsas = ConsultasFalsas()

  private val caso1: ProyeccionDto =
    JsonApi.decodeFromString(
      ProyeccionDto.serializer(),
      requireNotNull(javaClass.classLoader?.getResource("api/caso1-proyeccion-r2.json")).readText(),
    )

  @Test
  fun exitoConLaProyeccionDelCaso1() {
    falsas.proyeccion = Resultado.Exito(caso1, 7)

    val estado = GraficoViewModel(falsas, "id-4").estado.value

    assertEquals(EstadoConsulta.Contenido(vistaGrafico(caso1), 7L), estado)
    assertEquals(listOf("proyeccion:id-4"), falsas.consultadas)
  }

  @Test
  fun sinConexionConservaLaCopiaGuardada() {
    falsas.proyeccion = Resultado.Exito(caso1, 5, avisoCache = TipoError.SIN_CONEXION)

    val estado = GraficoViewModel(falsas, "id-4").estado.value

    assertEquals(EstadoConsulta.Contenido(vistaGrafico(caso1), 5L, TipoError.SIN_CONEXION), estado)
  }

  @Test
  fun errorDelServidorYActualizar() {
    val vm = GraficoViewModel(falsas, "id-4")
    assertEquals(EstadoConsulta.Error(ERROR_SERVIDOR), vm.estado.value)

    falsas.proyeccion = Resultado.Exito(caso1, 9)
    vm.actualizar()

    assertEquals(EstadoConsulta.Contenido(vistaGrafico(caso1), 9L), vm.estado.value)
    assertFalse(vm.actualizando.value)
  }
}
