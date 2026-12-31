package ec.edu.espoch.proyecsales.ui.componentes

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.AvisoSuave
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.formatearFechaHora

/** Estado de una consulta a la API, común a todas las pantallas (TI-19.1). */
sealed interface EstadoConsulta<out T> {
  data object Cargando : EstadoConsulta<Nothing>

  data class Error(val error: Resultado.Error) : EstadoConsulta<Nothing>

  data object Vacio : EstadoConsulta<Nothing>

  /** avisoCache != null: es la copia guardada porque no se pudo actualizar (HU-22). */
  data class Contenido<T>(val datos: T, val consultadoEn: Long, val avisoCache: TipoError? = null) :
    EstadoConsulta<T>
}

/** Convierte la respuesta del repositorio; `esVacio` decide cuándo mostrar el mensaje de lista vacía. */
fun <T> Resultado<T>.aEstado(esVacio: (T) -> Boolean = { false }): EstadoConsulta<T> =
  when (this) {
    is Resultado.Error -> EstadoConsulta.Error(this)
    is Resultado.Exito ->
      if (esVacio(datos)) EstadoConsulta.Vacio else EstadoConsulta.Contenido(datos, consultadoEn, avisoCache)
  }

/** Reintentar solo tiene sentido cuando el problema es la red o el servidor (C.3). */
private val ERRORES_CON_REINTENTO = setOf(TipoError.SIN_CONEXION, TipoError.SERVIDOR)

/**
 * Muestra cargando, error (con Reintentar o con los motivos de un 422), vacío o el contenido.
 * Con `onActualizar` se puede deslizar hacia abajo para actualizar.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun <T> ContenidoConsulta(
  estado: EstadoConsulta<T>,
  mensajeVacio: String,
  onReintentar: () -> Unit,
  modifier: Modifier = Modifier,
  actualizando: Boolean = false,
  onActualizar: (() -> Unit)? = null,
  contenido: @Composable (T) -> Unit,
) {
  val cuerpo: @Composable () -> Unit = {
    when (estado) {
      EstadoConsulta.Cargando ->
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
      is EstadoConsulta.Error -> MensajeError(estado.error, onReintentar)
      EstadoConsulta.Vacio -> MensajeCentrado { Text(mensajeVacio, textAlign = TextAlign.Center, color = TextoSecundario) }
      is EstadoConsulta.Contenido ->
        if (estado.avisoCache == null) {
          contenido(estado.datos)
        } else {
          Column(Modifier.fillMaxSize()) {
            AvisoDatosGuardados(estado.avisoCache, estado.consultadoEn, onActualizar ?: onReintentar)
            Box(Modifier.weight(1f)) { contenido(estado.datos) }
          }
        }
    }
  }
  if (onActualizar == null || estado == EstadoConsulta.Cargando) {
    Box(modifier.fillMaxSize()) { cuerpo() }
  } else {
    PullToRefreshBox(isRefreshing = actualizando, onRefresh = onActualizar, modifier = modifier.fillMaxSize()) {
      cuerpo()
    }
  }
}

/** "Sin conexión. Datos del 05/01/2027, 18:30." */
fun textoAvisoCache(motivo: TipoError, consultadoEn: Long): String {
  val causa = if (motivo == TipoError.SIN_CONEXION) "Sin conexión" else "El servidor no está disponible"
  return "$causa. Datos del ${formatearFechaHora(consultadoEn)}."
}

/** Aviso sobre el contenido cuando se muestra la copia guardada (PA-22.1), con Reintentar. */
@Composable
private fun AvisoDatosGuardados(motivo: TipoError, consultadoEn: Long, onReintentar: () -> Unit) {
  Row(
    modifier = Modifier.fillMaxWidth().background(AvisoSuave).padding(start = 16.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Text(
      textoAvisoCache(motivo, consultadoEn),
      color = Aviso,
      style = MaterialTheme.typography.bodyMedium,
      modifier = Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
    )
    TextButton(onClick = onReintentar) { Text("Reintentar") }
  }
}

/** Columna centrada y desplazable: así también se puede deslizar para actualizar sobre un mensaje. */
@Composable
private fun MensajeCentrado(contenido: @Composable () -> Unit) {
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    contenido()
  }
}

@Composable
private fun MensajeError(error: Resultado.Error, onReintentar: () -> Unit) {
  MensajeCentrado {
    Text(
      error.mensaje,
      color = ErrorRojo,
      style = MaterialTheme.typography.titleMedium,
      textAlign = TextAlign.Center,
      modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
    )
    if (error.motivos.isNotEmpty()) {
      Tarjeta(Modifier.fillMaxWidth()) {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
          error.motivos.forEach { Text("• $it", style = MaterialTheme.typography.bodyMedium) }
        }
      }
    }
    if (error.tipo == TipoError.CALCULO_BLOQUEADO) {
      Text("Se corrige en la aplicación web", color = TextoSecundario, textAlign = TextAlign.Center)
    }
    if (error.tipo in ERRORES_CON_REINTENTO) {
      Button(onClick = onReintentar) { Text("Reintentar") }
    }
  }
}

@Preview(name = "Error 422 con motivos", showBackground = true, heightDp = 420)
@Composable
private fun VistaCalculoBloqueado() {
  TemaProyecSales {
    ContenidoConsulta<Unit>(
      estado =
        EstadoConsulta.Error(
          Resultado.Error(
            TipoError.CALCULO_BLOQUEADO,
            Mensajes.CALCULO_BLOQUEADO,
            listOf("Las participaciones de las líneas suman 90 %, deben sumar 100 %."),
          )
        ),
      mensajeVacio = "",
      onReintentar = {},
    ) {}
  }
}

@Preview(name = "Sin conexión", showBackground = true, heightDp = 320)
@Composable
private fun VistaSinConexion() {
  TemaProyecSales {
    ContenidoConsulta<Unit>(
      estado = EstadoConsulta.Error(Resultado.Error(TipoError.SIN_CONEXION, Mensajes.SIN_CONEXION)),
      mensajeVacio = "",
      onReintentar = {},
    ) {}
  }
}
