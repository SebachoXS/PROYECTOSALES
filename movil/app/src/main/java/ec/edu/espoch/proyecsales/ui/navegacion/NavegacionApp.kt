package ec.edu.espoch.proyecsales.ui.navegacion

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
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
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.detalle.DetalleScreen
import ec.edu.espoch.proyecsales.ui.inicio.InicioScreen
import ec.edu.espoch.proyecsales.ui.inicio.InicioViewModel
import ec.edu.espoch.proyecsales.ui.login.EstadoSesion
import ec.edu.espoch.proyecsales.ui.login.LoginScreen
import ec.edu.espoch.proyecsales.ui.login.SesionViewModel
import ec.edu.espoch.proyecsales.ui.resumen.ResumenScreen
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo

/**
 * Navegación de la app.
 * - Con sesión guardada abre Inicio; sin ella, el inicio de sesión.
 * - Ingresar, cerrar sesión o un token vencido crean una pila nueva: con Atrás no se vuelve
 *   a la pantalla anterior (ni a Inicio después de cerrar sesión, ni al login después de ingresar).
 * - Resumen y Detalle muestran todavía los datos de ejemplo: los conectan TI-19.1 y TI-20.1.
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
      // Una pila por usuario: al volver a ingresar se empieza de cero.
      key(actual.usuario.id) {
        PilaConSesion(
          nombreUsuario = actual.usuario.nombre,
          repositorio = repositorio,
          onCerrarSesion = sesionVm::cerrarSesion,
        )
      }
  }
}

@Composable
private fun PilaConSesion(nombreUsuario: String, repositorio: Repositorio, onCerrarSesion: () -> Unit) {
  val pila = rememberNavBackStack(RutaInicio)
  NavDisplay(
    backStack = pila,
    onBack = { pila.removeLastOrNull() },
    entryDecorators =
      listOf(rememberSaveableStateHolderNavEntryDecorator(), rememberViewModelStoreNavEntryDecorator()),
    entryProvider =
      entryProvider<NavKey> {
        entry<RutaInicio> {
          val inicioVm: InicioViewModel = viewModel { InicioViewModel(repositorio) }
          val estado by inicioVm.estado.collectAsStateWithLifecycle()
          val error = estado.error
          when {
            estado.cargando -> Cargando()
            error != null -> ErrorConReintento(error, inicioVm::cargarEmpresas, onCerrarSesion)
            else ->
              InicioScreen(
                nombreUsuario = nombreUsuario,
                empresas = estado.empresas,
                empresaAbiertaId = estado.empresaAbiertaId,
                escenarios = estado.escenarios,
                cargandoEscenarios = estado.cargandoEscenarios,
                errorEscenarios = estado.errorEscenarios,
                onEmpresa = inicioVm::alternarEmpresa,
                onEscenario = { pila.add(RutaResumen(it.id, it.nombre)) },
                onCerrarSesion = onCerrarSesion,
              )
          }
        }
        entry<RutaResumen> { ruta ->
          ResumenScreen(
            resumen = Ejemplo.resumenCaso1,
            onVerDetalle = { pila.add(RutaDetalle(ruta.escenarioId, ruta.nombre)) },
            onVerGrafico = {}, // HU-21 (reserva).
            onAtras = { pila.removeLastOrNull() },
          )
        }
        entry<RutaDetalle> { ruta ->
          val presupuesto =
            if (ruta.nombre.contains("Subcategor", ignoreCase = true)) Ejemplo.presupuestoCaso3
            else Ejemplo.presupuestoCaso1
          DetalleScreen(presupuesto = presupuesto, onAtras = { pila.removeLastOrNull() })
        }
      },
  )
}

@Composable
private fun Cargando() {
  Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
}

/** Error al cargar Inicio. TI-19.1 lo reemplaza por el componente común EstadoConsulta. */
@Composable
private fun ErrorConReintento(mensaje: String, onReintentar: () -> Unit, onCerrarSesion: () -> Unit) {
  Column(
    modifier = Modifier.fillMaxSize().padding(24.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    Text(mensaje, color = ErrorRojo, textAlign = TextAlign.Center)
    Button(onClick = onReintentar) { Text("Reintentar") }
    TextButton(onClick = onCerrarSesion) { Text("Cerrar sesión") }
  }
}
