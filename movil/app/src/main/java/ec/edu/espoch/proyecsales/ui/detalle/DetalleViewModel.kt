package ec.edu.espoch.proyecsales.ui.detalle

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Consultas
import ec.edu.espoch.proyecsales.datos.api.ControlDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioInfoDto
import ec.edu.espoch.proyecsales.datos.api.PeriodoValorDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.aEstado
import ec.edu.espoch.proyecsales.util.nombrePeriodo
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** Unidades y ventas (texto de la API) de una fila; ambos null en un período no válido. */
data class ValorMostrado(val unidades: Long?, val ventas: String?) {
  val valido: Boolean
    get() = unidades != null
}

/** Una línea o subcategoría tal como se muestra. `precio` es null si no se debe mostrar. */
data class FilaDetalle(
  val id: String,
  val nombre: String,
  val participacion: String,
  val precio: String?,
  val valor: ValorMostrado,
  val subcategorias: List<FilaDetalle> = emptyList(),
)

/** Opción del selector: x null = "Total". */
data class OpcionPeriodo(val x: Int?, val nombre: String)

/** Todo lo que pinta la pantalla Detalle, ya resuelto para el período elegido. */
data class VistaDetalle(
  val escenario: EscenarioInfoDto,
  val opciones: List<OpcionPeriodo>,
  val periodoX: Int?,
  val lineas: List<FilaDetalle>,
  val tituloTotal: String,
  val total: ValorMostrado,
  /** El período elegido tiene proyección negativa: "Proyección negativa: no se distribuye". */
  val periodoNoValido: Boolean,
  val controles: List<ControlDto>,
)

/** Arma la vista; los totales son los que envía la API, la app no suma nada. */
fun vistaDetalle(presupuesto: PresupuestoDto, periodoX: Int?): VistaDetalle {
  fun valor(periodos: List<PeriodoValorDto>, unidades: Long, ventas: String): ValorMostrado =
    if (periodoX == null) ValorMostrado(unidades, ventas)
    else periodos.firstOrNull { it.x == periodoX }.let { ValorMostrado(it?.unidades, it?.ventas) }

  val elegido = presupuesto.totalesPorPeriodo.firstOrNull { it.x == periodoX }
  return VistaDetalle(
    escenario = presupuesto.escenario,
    opciones =
      listOf(OpcionPeriodo(null, "Total")) +
        presupuesto.totalesPorPeriodo.map { OpcionPeriodo(it.x, nombrePeriodo(it.x, it.etiqueta)) },
    periodoX = elegido?.x,
    lineas =
      presupuesto.lineas.map { linea ->
        FilaDetalle(
          id = linea.id,
          nombre = linea.nombre,
          participacion = linea.participacion,
          // C.1: en una línea con subcategorías el precio de la categoría no se usa.
          precio = linea.precio.takeIf { linea.subcategorias.isEmpty() },
          valor = valor(linea.periodos, linea.totalUnidades, linea.totalVentas),
          subcategorias =
            linea.subcategorias.map { sub ->
              FilaDetalle(sub.id, sub.nombre, sub.participacion, sub.precio, valor(sub.periodos, sub.totalUnidades, sub.totalVentas))
            },
        )
      },
    tituloTotal = elegido?.let { nombrePeriodo(it.x, it.etiqueta) } ?: "Total del presupuesto",
    total =
      if (elegido == null) ValorMostrado(presupuesto.totalUnidades, presupuesto.totalVentas)
      else ValorMostrado(elegido.unidades, elegido.ventas),
    periodoNoValido = elegido != null && elegido.unidades == null,
    controles = presupuesto.controles,
  )
}

/** Detalle por línea, subcategoría y período (HU-20). */
class DetalleViewModel(private val consultas: Consultas, private val escenarioId: String) : ViewModel() {
  private val _presupuesto = MutableStateFlow<EstadoConsulta<PresupuestoDto>>(EstadoConsulta.Cargando)

  /** La respuesta completa, para los gráficos por mes y por línea (UI-03). */
  val presupuesto: StateFlow<EstadoConsulta<PresupuestoDto>> = _presupuesto.asStateFlow()
  private val periodoX = MutableStateFlow<Int?>(null)

  private val _actualizando = MutableStateFlow(false)
  val actualizando: StateFlow<Boolean> = _actualizando.asStateFlow()

  val estado: StateFlow<EstadoConsulta<VistaDetalle>> =
    combine(_presupuesto, periodoX) { consulta, x ->
        when (consulta) {
          is EstadoConsulta.Contenido ->
            EstadoConsulta.Contenido(vistaDetalle(consulta.datos, x), consulta.consultadoEn, consulta.avisoCache)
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
    _presupuesto.value = EstadoConsulta.Cargando
    viewModelScope.launch { _presupuesto.value = consultas.presupuesto(escenarioId).aEstado() }
  }

  /** Deslizar para actualizar; se conserva el período elegido. */
  fun actualizar() {
    if (_actualizando.value) return
    _actualizando.value = true
    viewModelScope.launch {
      _presupuesto.value = consultas.presupuesto(escenarioId).aEstado()
      _actualizando.value = false
    }
  }

  /** null = "Total". */
  fun elegirPeriodo(x: Int?) {
    periodoX.value = x
  }
}
