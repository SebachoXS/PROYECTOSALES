package ec.edu.espoch.proyecsales.ui.inicio

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Consultas
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.aEstado
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class EstadoInicio(
  val empresas: EstadoConsulta<List<EmpresaDto>> = EstadoConsulta.Cargando,
  val empresaAbiertaId: String? = null,
  /** Escenarios de la empresa abierta; null si no hay ninguna abierta. */
  val escenarios: EstadoConsulta<List<EscenarioDto>>? = null,
  val actualizando: Boolean = false,
)

/** Inicio: empresas del usuario y escenarios de la empresa abierta (HU-19). */
class InicioViewModel(private val consultas: Consultas) : ViewModel() {
  private val _estado = MutableStateFlow(EstadoInicio())
  val estado: StateFlow<EstadoInicio> = _estado.asStateFlow()

  init {
    cargarEmpresas()
  }

  /** Primera carga y Reintentar. */
  fun cargarEmpresas() {
    _estado.value = EstadoInicio()
    viewModelScope.launch { recibirEmpresas() }
  }

  /** Deslizar para actualizar: conserva lo que se ve mientras llega la respuesta. */
  fun actualizar() {
    if (_estado.value.actualizando) return
    _estado.update { it.copy(actualizando = true) }
    viewModelScope.launch {
      recibirEmpresas()
      _estado.update { it.copy(actualizando = false) }
    }
  }

  private suspend fun recibirEmpresas() {
    val empresas = consultas.empresas().aEstado { it.isEmpty() }
    val lista = (empresas as? EstadoConsulta.Contenido)?.datos.orEmpty()
    val abierta =
      _estado.value.empresaAbiertaId?.takeIf { id -> lista.any { it.id == id } }
        // Con una sola empresa, aparece abierta (C.3): el resumen queda a un toque (PA-19.3).
        ?: lista.singleOrNull()?.id
    _estado.update { it.copy(empresas = empresas, empresaAbiertaId = abierta, escenarios = null) }
    if (abierta != null) cargarEscenarios(abierta)
  }

  fun alternarEmpresa(empresa: EmpresaDto) {
    if (_estado.value.empresaAbiertaId == empresa.id) {
      _estado.update { it.copy(empresaAbiertaId = null, escenarios = null) }
    } else {
      _estado.update { it.copy(empresaAbiertaId = empresa.id) }
      viewModelScope.launch { cargarEscenarios(empresa.id) }
    }
  }

  fun reintentarEscenarios() {
    val id = _estado.value.empresaAbiertaId ?: return
    viewModelScope.launch { cargarEscenarios(id) }
  }

  private suspend fun cargarEscenarios(empresaId: String) {
    _estado.update { it.copy(escenarios = EstadoConsulta.Cargando) }
    val escenarios = consultas.escenarios(empresaId).aEstado { it.isEmpty() }
    // Si mientras tanto se abrió otra empresa, esta respuesta ya no sirve.
    if (_estado.value.empresaAbiertaId == empresaId) {
      _estado.update { it.copy(escenarios = escenarios) }
    }
  }
}
