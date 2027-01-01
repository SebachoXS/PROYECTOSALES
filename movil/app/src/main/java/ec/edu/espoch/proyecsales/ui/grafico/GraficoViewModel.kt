package ec.edu.espoch.proyecsales.ui.grafico

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Consultas
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.aEstado
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** Gráfico de tendencia con la proyección que envía la API (HU-21). */
class GraficoViewModel(private val consultas: Consultas, private val escenarioId: String) : ViewModel() {
  private val proyeccion = MutableStateFlow<EstadoConsulta<ProyeccionDto>>(EstadoConsulta.Cargando)

  private val _actualizando = MutableStateFlow(false)
  val actualizando: StateFlow<Boolean> = _actualizando.asStateFlow()

  val estado: StateFlow<EstadoConsulta<VistaGrafico>> =
    proyeccion
      .map { consulta ->
        when (consulta) {
          is EstadoConsulta.Contenido ->
            EstadoConsulta.Contenido(vistaGrafico(consulta.datos), consulta.consultadoEn, consulta.avisoCache)
          is EstadoConsulta.Error -> consulta
          EstadoConsulta.Cargando -> EstadoConsulta.Cargando
          EstadoConsulta.Vacio -> EstadoConsulta.Vacio
        }
      }
      .stateIn(viewModelScope, SharingStarted.Eagerly, EstadoConsulta.Cargando)

  init {
    cargar()
  }

  /** Primera carga y Reintentar. */
  fun cargar() {
    proyeccion.value = EstadoConsulta.Cargando
    viewModelScope.launch { proyeccion.value = consultas.proyeccion(escenarioId).aEstado() }
  }

  /** Deslizar para actualizar. */
  fun actualizar() {
    if (_actualizando.value) return
    _actualizando.value = true
    viewModelScope.launch {
      proyeccion.value = consultas.proyeccion(escenarioId).aEstado()
      _actualizando.value = false
    }
  }
}
