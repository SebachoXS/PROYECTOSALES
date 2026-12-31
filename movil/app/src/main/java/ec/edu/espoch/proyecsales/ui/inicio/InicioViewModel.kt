package ec.edu.espoch.proyecsales.ui.inicio

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Repositorio
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class EstadoInicio(
  val cargando: Boolean = true,
  val error: String? = null,
  val empresas: List<EmpresaDto> = emptyList(),
  val empresaAbiertaId: String? = null,
  val cargandoEscenarios: Boolean = false,
  val errorEscenarios: String? = null,
  val escenarios: List<EscenarioDto> = emptyList(),
)

/**
 * Empresas y escenarios desde la API.
 * TI-18.2 los consulta para que la sesión se use de verdad (un token vencido vuelve al login).
 * TI-19.1 agrega el componente EstadoConsulta, deslizar para actualizar y sus pruebas.
 */
class InicioViewModel(private val repositorio: Repositorio) : ViewModel() {
  private val _estado = MutableStateFlow(EstadoInicio())
  val estado: StateFlow<EstadoInicio> = _estado.asStateFlow()

  init {
    cargarEmpresas()
  }

  fun cargarEmpresas() {
    _estado.update { it.copy(cargando = true, error = null) }
    viewModelScope.launch {
      when (val resultado = repositorio.empresas()) {
        is Resultado.Error -> _estado.update { it.copy(cargando = false, error = resultado.mensaje) }
        is Resultado.Exito -> {
          val empresas = resultado.datos
          _estado.update { it.copy(cargando = false, empresas = empresas) }
          // Con una sola empresa, aparece abierta (C.3).
          empresas.singleOrNull()?.let(::abrirEmpresa)
        }
      }
    }
  }

  fun alternarEmpresa(empresa: EmpresaDto) {
    if (_estado.value.empresaAbiertaId == empresa.id) {
      _estado.update { it.copy(empresaAbiertaId = null, escenarios = emptyList(), errorEscenarios = null) }
    } else {
      abrirEmpresa(empresa)
    }
  }

  private fun abrirEmpresa(empresa: EmpresaDto) {
    _estado.update {
      it.copy(empresaAbiertaId = empresa.id, cargandoEscenarios = true, errorEscenarios = null, escenarios = emptyList())
    }
    viewModelScope.launch {
      val resultado = repositorio.escenarios(empresa.id)
      // Si mientras tanto se abrió otra empresa, esta respuesta ya no sirve.
      if (_estado.value.empresaAbiertaId != empresa.id) return@launch
      _estado.update {
        when (resultado) {
          is Resultado.Error -> it.copy(cargandoEscenarios = false, errorEscenarios = resultado.mensaje)
          is Resultado.Exito -> it.copy(cargandoEscenarios = false, escenarios = resultado.datos)
        }
      }
    }
  }
}
