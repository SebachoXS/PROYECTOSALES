package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.inicio.InicioViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test

class InicioViewModelTest {
  @get:Rule val main = ReglaMainDispatcher()

  private val andinos = EmpresaDto("id-2", "Calzados Andinos", "pares", "USD")
  private val trimestral = EmpresaDto("id-3", "Empresa Trimestral", "unidades", "USD")
  private val caso1 = EscenarioDto("id-4", "Caso 1 - Sprint Review", "MENSUAL", 3)
  private val falsas = ConsultasFalsas()

  @Test
  fun conUnaSolaEmpresaApareceAbiertaConSusEscenarios() {
    falsas.empresas = Resultado.Exito(listOf(andinos), 10)
    falsas.escenarios = mapOf("id-2" to Resultado.Exito(listOf(caso1), 11))

    val estado = InicioViewModel(falsas).estado.value

    assertEquals(EstadoConsulta.Contenido(listOf(andinos), 10L), estado.empresas)
    assertEquals("id-2", estado.empresaAbiertaId)
    // PA-19.3: el escenario ya está a la vista; un toque lleva al resumen.
    assertEquals(EstadoConsulta.Contenido(listOf(caso1), 11L), estado.escenarios)
  }

  @Test
  fun sinEmpresasMuestraElMensajeDeListaVacia() {
    falsas.empresas = Resultado.Exito(emptyList(), 0)

    val estado = InicioViewModel(falsas).estado.value

    assertEquals(EstadoConsulta.Vacio, estado.empresas)
    assertNull(estado.escenarios)
  }

  @Test
  fun conVariasEmpresasNingunaSeAbreHastaTocarla() {
    falsas.empresas = Resultado.Exito(listOf(andinos, trimestral), 0)
    falsas.escenarios = mapOf("id-3" to Resultado.Exito(emptyList(), 0))
    val vm = InicioViewModel(falsas)
    assertNull(vm.estado.value.empresaAbiertaId)

    vm.alternarEmpresa(trimestral)
    assertEquals("id-3", vm.estado.value.empresaAbiertaId)
    assertEquals("Empresa sin escenarios", EstadoConsulta.Vacio, vm.estado.value.escenarios)

    vm.alternarEmpresa(trimestral)
    assertNull("Tocarla otra vez la cierra", vm.estado.value.empresaAbiertaId)
  }

  @Test
  fun errorDelServidorYReintentar() {
    falsas.empresas = ERROR_SERVIDOR
    val vm = InicioViewModel(falsas)
    assertEquals(EstadoConsulta.Error(ERROR_SERVIDOR), vm.estado.value.empresas)

    falsas.empresas = Resultado.Exito(listOf(andinos, trimestral), 5)
    vm.cargarEmpresas()

    assertEquals(EstadoConsulta.Contenido(listOf(andinos, trimestral), 5L), vm.estado.value.empresas)
  }

  @Test
  fun actualizarConservaLaEmpresaAbiertaYVuelveAConsultar() {
    falsas.empresas = Resultado.Exito(listOf(andinos, trimestral), 0)
    falsas.escenarios = mapOf("id-2" to Resultado.Exito(listOf(caso1), 0))
    val vm = InicioViewModel(falsas)
    vm.alternarEmpresa(andinos)
    falsas.consultadas.clear()

    vm.actualizar()

    assertEquals(listOf("empresas", "escenarios:id-2"), falsas.consultadas)
    assertEquals("id-2", vm.estado.value.empresaAbiertaId)
    assertEquals(false, vm.estado.value.actualizando)
  }
}
