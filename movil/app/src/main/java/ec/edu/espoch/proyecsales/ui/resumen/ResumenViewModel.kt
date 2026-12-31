package ec.edu.espoch.proyecsales.ui.resumen

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Consultas
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.aEstado
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/** Resumen de un escenario, tal como lo envía la API (HU-19). */
class ResumenViewModel(private val consultas: Consultas, private val escenarioId: String) : ViewModel() {
  private val _estado = MutableStateFlow<EstadoConsulta<ResumenDto>>(EstadoConsulta.Cargando)
  val estado: StateFlow<EstadoConsulta<ResumenDto>> = _estado.asStateFlow()

  private val _actualizando = MutableStateFlow(false)
  val actualizando: StateFlow<Boolean> = _actualizando.asStateFlow()

  init {
    cargar()
  }

  /** Primera carga y Reintentar. */
  fun cargar() {
    _estado.value = EstadoConsulta.Cargando
    viewModelScope.launch { _estado.value = consultas.resumen(escenarioId).aEstado() }
  }

  /** Deslizar para actualizar. */
  fun actualizar() {
    if (_actualizando.value) return
    _actualizando.value = true
    viewModelScope.launch {
      _estado.value = consultas.resumen(escenarioId).aEstado()
      _actualizando.value = false
    }
  }
}
