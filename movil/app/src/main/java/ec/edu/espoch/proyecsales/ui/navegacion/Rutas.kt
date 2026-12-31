package ec.edu.espoch.proyecsales.ui.navegacion

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

/*
 * Pantallas de la app (Navigation 3, la navegación que trae la plantilla de Android Studio).
 * Supuesto: se usa Navigation 3 en lugar de Navigation Compose porque la plantilla actual
 * ya la incluye y B.2 pide conservar lo que genera la plantilla.
 */

@Serializable data object RutaLogin : NavKey

@Serializable data object RutaInicio : NavKey

@Serializable data class RutaResumen(val escenarioId: String, val nombre: String) : NavKey

@Serializable data class RutaDetalle(val escenarioId: String, val nombre: String) : NavKey
