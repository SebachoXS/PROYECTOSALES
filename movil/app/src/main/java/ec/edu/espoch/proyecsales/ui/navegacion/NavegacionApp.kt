package ec.edu.espoch.proyecsales.ui.navegacion

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.detalle.DetalleScreen
import ec.edu.espoch.proyecsales.ui.inicio.InicioScreen
import ec.edu.espoch.proyecsales.ui.login.EstadoLogin
import ec.edu.espoch.proyecsales.ui.login.LoginScreen
import ec.edu.espoch.proyecsales.ui.resumen.ResumenScreen

/**
 * Navegación de la app.
 * TI-18.1: recorre las maquetas con los datos de ejemplo del caso 1 y del caso 3, sin red.
 * TI-18.2 la conecta al repositorio: sesión guardada, API real y errores (C.3).
 */
@Composable
fun NavegacionApp() {
  val pila = rememberNavBackStack(RutaLogin)
  var correo by rememberSaveable { mutableStateOf("") }
  var empresaAbierta by rememberSaveable { mutableStateOf(Ejemplo.empresas.singleOrNull()?.id) }

  NavDisplay(
    backStack = pila,
    onBack = { pila.removeLastOrNull() },
    entryProvider =
      entryProvider {
        entry<RutaLogin> {
          // La contraseña no se guarda en rememberSaveable: solo vive en memoria (B.2).
          var contrasena by androidx.compose.runtime.remember { mutableStateOf("") }
          LoginScreen(
            estado = EstadoLogin(correo = correo, contrasena = contrasena),
            onCorreo = { correo = it },
            onContrasena = { contrasena = it },
            onIngresar = {
              // Ingresar reemplaza la pila: Atrás no vuelve al login.
              pila.clear()
              pila.add(RutaInicio)
            },
          )
        }
        entry<RutaInicio> {
          InicioScreen(
            nombreUsuario = Ejemplo.usuario.nombre,
            empresas = Ejemplo.empresas,
            empresaAbiertaId = empresaAbierta,
            escenarios = Ejemplo.escenarios,
            onEmpresa = { empresaAbierta = if (empresaAbierta == it.id) null else it.id },
            onEscenario = { pila.add(RutaResumen(it.id, it.nombre)) },
            onCerrarSesion = {
              pila.clear()
              pila.add(RutaLogin)
            },
          )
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
