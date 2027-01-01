package ec.edu.espoch.proyecsales.ui.login

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Repositorio
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.api.UsuarioDto
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** En qué punto está la sesión: decide si la app muestra el inicio de sesión o Inicio. */
sealed interface EstadoSesion {
  data object Cargando : EstadoSesion

  data object SinSesion : EstadoSesion

  /**
   * `numero` cambia en cada inicio de sesión: las pantallas lo usan en su clave para no
   * reutilizar el estado de una sesión anterior (por ejemplo, el error de una sesión vencida).
   */
  data class ConSesion(val usuario: UsuarioDto, val numero: Int = 0) : EstadoSesion
}

/** Milisegundos de espera tras los que se avisa que el servidor puede estar despertando (TI-18.2). */
const val ESPERA_AVISO_LENTO_MS = 5_000L

/**
 * Sesión de la app y formulario de inicio de sesión.
 * Entran los tres roles, porque la API los acepta; la app es de solo consulta para todos. // Supuesto
 */
class SesionViewModel(private val repositorio: Repositorio) : ViewModel() {
  private val _estado = MutableStateFlow<EstadoSesion>(EstadoSesion.Cargando)
  val estado: StateFlow<EstadoSesion> = _estado.asStateFlow()

  private val _login = MutableStateFlow(EstadoLogin())

  /** Cuántas sesiones se han abierto desde que arrancó la app. */
  private var sesiones = 0
  val login: StateFlow<EstadoLogin> = _login.asStateFlow()

  init {
    viewModelScope.launch {
      _estado.value = repositorio.sesionGuardada()?.let { EstadoSesion.ConSesion(it, ++sesiones) } ?: EstadoSesion.SinSesion
    }
    viewModelScope.launch {
      repositorio.sesionExpirada.collect {
        _login.value = EstadoLogin(correo = _login.value.correo, error = Mensajes.SESION_EXPIRADA)
        _estado.value = EstadoSesion.SinSesion
      }
    }
  }

  fun onCorreo(correo: String) = _login.update { it.copy(correo = correo, error = null) }

  fun onContrasena(contrasena: String) = _login.update { it.copy(contrasena = contrasena, error = null) }

  fun ingresar() {
    val actual = _login.value
    if (actual.cargando || actual.correo.isBlank() || actual.contrasena.isEmpty()) return
    _login.update { it.copy(cargando = true, conectandoLento = false, error = null) }
    viewModelScope.launch {
      val avisoLento = launch {
        delay(ESPERA_AVISO_LENTO_MS)
        _login.update { it.copy(conectandoLento = true) }
      }
      val resultado = repositorio.iniciarSesion(actual.correo, actual.contrasena)
      avisoLento.cancel()
      when (resultado) {
        is Resultado.Exito -> {
          // La contraseña se descarta en cuanto se usa (B.2).
          _login.value = EstadoLogin(correo = actual.correo.trim())
          _estado.value = EstadoSesion.ConSesion(resultado.datos, ++sesiones)
        }
        is Resultado.Error ->
          _login.update { it.copy(cargando = false, conectandoLento = false, error = resultado.mensaje) }
      }
    }
  }

  fun cerrarSesion() {
    viewModelScope.launch {
      repositorio.cerrarSesion()
      _login.value = EstadoLogin(correo = _login.value.correo)
      _estado.value = EstadoSesion.SinSesion
    }
  }
}
