package ec.edu.espoch.proyecsales.ui.navegacion

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator
import androidx.navigation3.ui.NavDisplay
import ec.edu.espoch.proyecsales.ProyecSalesApp
import ec.edu.espoch.proyecsales.datos.Repositorio
import ec.edu.espoch.proyecsales.ui.detalle.DetalleScreen
import ec.edu.espoch.proyecsales.ui.detalle.DetalleViewModel
import ec.edu.espoch.proyecsales.ui.grafico.GraficoScreen
import ec.edu.espoch.proyecsales.ui.grafico.GraficoViewModel
import ec.edu.espoch.proyecsales.ui.inicio.InicioScreen
import ec.edu.espoch.proyecsales.ui.inicio.InicioViewModel
import ec.edu.espoch.proyecsales.ui.login.EstadoSesion
import ec.edu.espoch.proyecsales.ui.login.LoginScreen
import ec.edu.espoch.proyecsales.ui.login.SesionViewModel
import ec.edu.espoch.proyecsales.ui.resumen.ResumenScreen
import ec.edu.espoch.proyecsales.ui.resumen.ResumenViewModel

/**
 * Navegación de la app.
 * - Con sesión guardada abre Inicio; sin ella, el inicio de sesión.
 * - Ingresar, cerrar sesión o un token vencido crean una pila nueva: con Atrás no se vuelve
 *   a la pantalla anterior (ni a Inicio después de cerrar sesión, ni al login después de ingresar).
 */
@Composable
fun NavegacionApp() {
  val repositorio = (LocalContext.current.applicationContext as ProyecSalesApp).contenedor.repositorio
  val sesionVm: SesionViewModel = viewModel { SesionViewModel(repositorio) }
  val sesion by sesionVm.estado.collectAsStateWithLifecycle()

  when (val actual = sesion) {
    EstadoSesion.Cargando -> Cargando()
    EstadoSesion.SinSesion -> {
      val login by sesionVm.login.collectAsStateWithLifecycle()
      LoginScreen(
        estado = login,
        onCorreo = sesionVm::onCorreo,
        onContrasena = sesionVm::onContrasena,
        onIngresar = sesionVm::ingresar,
      )
    }
    is EstadoSesion.ConSesion ->
      // Una pila por sesión: al volver a ingresar se empieza de cero.
      key(actual.numero) {
        PilaConSesion(
          sesion = actual.numero,
          nombreUsuario = actual.usuario.nombre,
          repositorio = repositorio,
          onCerrarSesion = sesionVm::cerrarSesion,
        )
      }
  }
}

@Composable
private fun PilaConSesion(sesion: Int, nombreUsuario: String, repositorio: Repositorio, onCerrarSesion: () -> Unit) {
  // Los ViewModel y el estado de cada pantalla se guardan con esta clave. Sin el número de
  // sesión, al volver a ingresar se reutilizaba la pantalla de la sesión anterior.
  fun clave(ruta: NavKey): Any = "$sesion|$ruta"
  val pila = rememberNavBackStack(RutaInicio)
  NavDisplay(
    backStack = pila,
    onBack = { pila.removeLastOrNull() },
    entryDecorators =
      listOf(rememberSaveableStateHolderNavEntryDecorator(), rememberViewModelStoreNavEntryDecorator()),
    entryProvider =
      entryProvider<NavKey> {
        entry<RutaInicio>(clazzContentKey = ::clave) {
          val inicioVm: InicioViewModel = viewModel { InicioViewModel(repositorio) }
          val estado by inicioVm.estado.collectAsStateWithLifecycle()
          InicioScreen(
            nombreUsuario = nombreUsuario,
            estado = estado,
            onEmpresa = inicioVm::alternarEmpresa,
            onEscenario = { pila.add(RutaResumen(it.id, it.nombre)) },
            onReintentar = inicioVm::cargarEmpresas,
            onReintentarEscenarios = inicioVm::reintentarEscenarios,
            onActualizar = inicioVm::actualizar,
            onCerrarSesion = onCerrarSesion,
          )
        }
        entry<RutaResumen>(clazzContentKey = ::clave) { ruta ->
          val resumenVm: ResumenViewModel = viewModel { ResumenViewModel(repositorio, ruta.escenarioId) }
          val estado by resumenVm.estado.collectAsStateWithLifecycle()
          val actualizando by resumenVm.actualizando.collectAsStateWithLifecycle()
          ResumenScreen(
            nombre = ruta.nombre,
            estado = estado,
            actualizando = actualizando,
            onReintentar = resumenVm::cargar,
            onActualizar = resumenVm::actualizar,
            onVerDetalle = { pila.add(RutaDetalle(ruta.escenarioId, ruta.nombre)) },
            onVerGrafico = { pila.add(RutaGrafico(ruta.escenarioId, ruta.nombre)) },
            onAtras = { pila.removeLastOrNull() },
          )
        }
        entry<RutaDetalle>(clazzContentKey = ::clave) { ruta ->
          val detalleVm: DetalleViewModel = viewModel { DetalleViewModel(repositorio, ruta.escenarioId) }
          val estado by detalleVm.estado.collectAsStateWithLifecycle()
          val actualizando by detalleVm.actualizando.collectAsStateWithLifecycle()
          DetalleScreen(
            nombre = ruta.nombre,
            estado = estado,
            actualizando = actualizando,
            onPeriodo = detalleVm::elegirPeriodo,
            onReintentar = detalleVm::cargar,
            onActualizar = detalleVm::actualizar,
            onAtras = { pila.removeLastOrNull() },
          )
        }
        entry<RutaGrafico>(clazzContentKey = ::clave) { ruta ->
          val graficoVm: GraficoViewModel = viewModel { GraficoViewModel(repositorio, ruta.escenarioId) }
          val estado by graficoVm.estado.collectAsStateWithLifecycle()
          val actualizando by graficoVm.actualizando.collectAsStateWithLifecycle()
          GraficoScreen(
            nombre = ruta.nombre,
            estado = estado,
            actualizando = actualizando,
            onReintentar = graficoVm::cargar,
            onActualizar = graficoVm::actualizar,
            onAtras = { pila.removeLastOrNull() },
          )
        }
      },
  )
}

@Composable
private fun Cargando() {
  Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
}
