package ec.edu.espoch.proyecsales.ui.escenario

import android.content.res.Configuration
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.displayCutoutPadding
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.EscenarioInfoDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.confiabilidad.PestanaConfiabilidad
import ec.edu.espoch.proyecsales.ui.detalle.PestanaPorMes
import ec.edu.espoch.proyecsales.ui.detalle.VistaDetalle
import ec.edu.espoch.proyecsales.ui.detalle.vistaDetalle
import ec.edu.espoch.proyecsales.ui.grafico.PestanaGraficos
import ec.edu.espoch.proyecsales.ui.grafico.VistaGrafico
import ec.edu.espoch.proyecsales.ui.grafico.vistaGrafico
import ec.edu.espoch.proyecsales.ui.inicio.nombreTipoPeriodo
import ec.edu.espoch.proyecsales.ui.resumen.PestanaResumen
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.PrimarioSuave
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

/** Pestañas del escenario, en la barra inferior. */
enum class Pestana(val titulo: String, val icono: IconoPestana) {
  RESUMEN("Resumen", IconoPestana.RESUMEN),
  GRAFICOS("Gráficos", IconoPestana.GRAFICOS),
  POR_MES("Por mes", IconoPestana.POR_MES),
  CONFIABILIDAD("Confiabilidad", IconoPestana.CONFIABILIDAD),
}

/** Lo que cada pestaña necesita de la API; cada consulta tiene su estado. */
data class EstadoEscenario(
  val resumen: EstadoConsulta<ResumenDto>,
  val presupuesto: EstadoConsulta<PresupuestoDto>,
  val detalle: EstadoConsulta<VistaDetalle>,
  val grafico: EstadoConsulta<VistaGrafico>,
  val actualizando: Boolean = false,
)

/**
 * Un escenario con cuatro pestañas: Resumen, Gráficos, Por mes y Confiabilidad (UI-03).
 * Reintentar y deslizar para actualizar vuelven a pedir las tres consultas.
 * `nombre` es el del escenario elegido, para el encabezado mientras carga.
 */
@Composable
fun EscenarioScreen(
  nombre: String,
  estado: EstadoEscenario,
  onReintentar: () -> Unit,
  onActualizar: () -> Unit,
  onPeriodo: (Int?) -> Unit,
  onMisEmpresas: () -> Unit,
  modifier: Modifier = Modifier,
  pestanaInicial: Pestana = Pestana.RESUMEN,
) {
  var pestana by rememberSaveable { mutableStateOf(pestanaInicial) }
  val escenario = infoEscenario(estado)
  // En horizontal las pestañas van a un costado para dejar más alto al contenido.
  val horizontal = LocalConfiguration.current.orientation == Configuration.ORIENTATION_LANDSCAPE
  Scaffold(
    modifier = modifier,
    topBar = { Encabezado(nombre, escenario, horizontal, onMisEmpresas) },
    bottomBar = { if (!horizontal) BarraPestanas(pestana) { pestana = it } },
  ) { relleno ->
    if (horizontal) {
      Row(Modifier.padding(relleno)) {
        RielPestanas(pestana) { pestana = it }
        ContenidoPestana(pestana, estado, onReintentar, onActualizar, onPeriodo, Modifier.weight(1f))
      }
    } else {
      ContenidoPestana(pestana, estado, onReintentar, onActualizar, onPeriodo, Modifier.padding(relleno))
    }
  }
}

@Composable
private fun ContenidoPestana(
  pestana: Pestana,
  estado: EstadoEscenario,
  onReintentar: () -> Unit,
  onActualizar: () -> Unit,
  onPeriodo: (Int?) -> Unit,
  contenido: Modifier,
) {
    when (pestana) {
      Pestana.RESUMEN ->
        ContenidoConsulta(
          estado = estado.resumen,
          mensajeVacio = "",
          onReintentar = onReintentar,
          actualizando = estado.actualizando,
          onActualizar = onActualizar,
          modifier = contenido,
        ) {
          PestanaResumen(it, (estado.presupuesto as? EstadoConsulta.Contenido)?.datos)
        }
      Pestana.GRAFICOS ->
        ContenidoConsulta(
          estado = estado.grafico,
          mensajeVacio = "",
          onReintentar = onReintentar,
          actualizando = estado.actualizando,
          onActualizar = onActualizar,
          modifier = contenido,
        ) {
          PestanaGraficos(it, (estado.presupuesto as? EstadoConsulta.Contenido)?.datos)
        }
      Pestana.POR_MES ->
        ContenidoConsulta(
          estado = estado.detalle,
          mensajeVacio = "",
          onReintentar = onReintentar,
          actualizando = estado.actualizando,
          onActualizar = onActualizar,
          modifier = contenido,
        ) { vista ->
          val presupuesto = (estado.presupuesto as? EstadoConsulta.Contenido)?.datos
          if (presupuesto != null) {
            PestanaPorMes(vista, presupuesto, (estado.grafico as? EstadoConsulta.Contenido)?.datos?.historicos.orEmpty(), onPeriodo)
          }
        }
      Pestana.CONFIABILIDAD ->
        ContenidoConsulta(
          estado = estado.grafico,
          mensajeVacio = "",
          onReintentar = onReintentar,
          actualizando = estado.actualizando,
          onActualizar = onActualizar,
          modifier = contenido,
        ) {
          PestanaConfiabilidad(it)
        }
    }
}

/** Datos del escenario de la primera consulta que ya llegó. */
private fun infoEscenario(estado: EstadoEscenario): EscenarioInfoDto? =
  (estado.resumen as? EstadoConsulta.Contenido)?.datos?.escenario
    ?: (estado.presupuesto as? EstadoConsulta.Contenido)?.datos?.escenario
    ?: (estado.grafico as? EstadoConsulta.Contenido)?.datos?.escenario

@Composable
private fun Encabezado(nombre: String, escenario: EscenarioInfoDto?, compacto: Boolean, onMisEmpresas: () -> Unit) {
  val vertical = if (compacto) 4.dp else 12.dp
  Row(
    modifier =
      Modifier.fillMaxWidth()
        .background(CasiNegro)
        .statusBarsPadding()
        .displayCutoutPadding()
        .padding(start = 20.dp, end = 12.dp, top = vertical, bottom = vertical + 2.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Column(Modifier.weight(1f).padding(end = 12.dp)) {
      Text(
        escenario?.let { "${it.nombre} - ${it.empresa}" } ?: nombre,
        style = MaterialTheme.typography.titleMedium,
        color = Superficie,
        maxLines = if (compacto) 1 else 2,
        overflow = TextOverflow.Ellipsis,
      )
      if (escenario != null) {
        Text(
          "${nombreTipoPeriodo(escenario.tipoPeriodo)} · ${escenario.unidadMedida} · ${escenario.moneda}",
          style = MaterialTheme.typography.bodySmall,
          color = Superficie.copy(alpha = 0.7f),
        )
      }
    }
    OutlinedButton(
      onClick = onMisEmpresas,
      border = BorderStroke(1.dp, Superficie.copy(alpha = 0.5f)),
    ) {
      Text("‹ Mis empresas", color = Superficie, style = MaterialTheme.typography.labelLarge)
    }
  }
}

@Composable
private fun RielPestanas(actual: Pestana, onPestana: (Pestana) -> Unit) {
  NavigationRail(containerColor = Superficie, modifier = Modifier.displayCutoutPadding()) {
    Pestana.entries.forEach { pestana ->
      val elegida = pestana == actual
      NavigationRailItem(
        selected = elegida,
        onClick = { onPestana(pestana) },
        alwaysShowLabel = false,
        // Sin su nombre visible, TalkBack lee el título de la pestaña.
        modifier = if (elegida) Modifier else Modifier.semantics { contentDescription = pestana.titulo },
        icon = { Icono(pestana.icono, if (elegida) Primario else TextoSecundario) },
        label = {
          Text(
            pestana.titulo,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = if (elegida) FontWeight.Bold else FontWeight.Normal,
            maxLines = 1,
          )
        },
        colors =
          NavigationRailItemDefaults.colors(
            indicatorColor = PrimarioSuave,
            selectedTextColor = CasiNegro,
            unselectedTextColor = TextoSecundario,
          ),
      )
    }
  }
}

@Composable
private fun BarraPestanas(actual: Pestana, onPestana: (Pestana) -> Unit) {
  NavigationBar(containerColor = Superficie, tonalElevation = 0.dp) {
    Pestana.entries.forEach { pestana ->
      val elegida = pestana == actual
      NavigationBarItem(
        selected = elegida,
        onClick = { onPestana(pestana) },
        icon = { Icono(pestana.icono, if (elegida) Primario else TextoSecundario) },
        label = {
          Text(
            pestana.titulo,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = if (elegida) FontWeight.Bold else FontWeight.Normal,
            maxLines = 1,
          )
        },
        colors =
          NavigationBarItemDefaults.colors(
            indicatorColor = PrimarioSuave,
            selectedTextColor = CasiNegro,
            unselectedTextColor = TextoSecundario,
          ),
      )
    }
  }
}

private fun estadoEjemplo(): EstadoEscenario =
  EstadoEscenario(
    resumen = EstadoConsulta.Contenido(Ejemplo.resumenCaso1.copy(r2 = "0.9907", confiabilidad = "ALTA"), 0),
    presupuesto = EstadoConsulta.Contenido(Ejemplo.presupuestoCaso1, 0),
    detalle = EstadoConsulta.Contenido(vistaDetalle(Ejemplo.presupuestoCaso1, 7), 0),
    grafico = EstadoConsulta.Contenido(vistaGrafico(Ejemplo.proyeccionCaso1), 0),
  )

@Composable
private fun VistaEscenario(pestana: Pestana) {
  TemaProyecSales {
    EscenarioScreen("Caso 1 - Sprint Review", estadoEjemplo(), {}, {}, {}, {}, pestanaInicial = pestana)
  }
}

@Preview(name = "Resumen", showSystemUi = true)
@Composable
private fun VistaResumen() = VistaEscenario(Pestana.RESUMEN)

@Preview(name = "Gráficos", showSystemUi = true)
@Composable
private fun VistaGraficos() = VistaEscenario(Pestana.GRAFICOS)

@Preview(name = "Por mes", showSystemUi = true)
@Composable
private fun VistaPorMes() = VistaEscenario(Pestana.POR_MES)

@Preview(name = "Confiabilidad", showSystemUi = true)
@Composable
private fun VistaConfiabilidad() = VistaEscenario(Pestana.CONFIABILIDAD)
