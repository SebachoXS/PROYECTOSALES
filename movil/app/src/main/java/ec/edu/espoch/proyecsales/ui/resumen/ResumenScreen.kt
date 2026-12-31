package ec.edu.espoch.proyecsales.ui.resumen

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.Indicador
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.componentes.TipoEstado
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearDosDecimales
import ec.edu.espoch.proyecsales.util.formatearMoneda
import ec.edu.espoch.proyecsales.util.formatearPorcentaje
import ec.edu.espoch.proyecsales.util.formatearR2
import ec.edu.espoch.proyecsales.util.formatearUnidades
import ec.edu.espoch.proyecsales.util.NO_APLICA

/**
 * Resumen del presupuesto (C.3): solo muestra lo que envía la API, no calcula nada.
 * `nombre` es el del escenario elegido, para el título mientras carga.
 */
@Composable
fun ResumenScreen(
  nombre: String,
  estado: EstadoConsulta<ResumenDto>,
  actualizando: Boolean,
  onReintentar: () -> Unit,
  onActualizar: () -> Unit,
  onVerDetalle: () -> Unit,
  onVerGrafico: () -> Unit,
  onAtras: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val escenario = (estado as? EstadoConsulta.Contenido)?.datos?.escenario
  Scaffold(
    modifier = modifier,
    topBar = { BarraSuperior(titulo = escenario?.nombre ?: nombre, subtitulo = escenario?.empresa, onAtras = onAtras) },
  ) { relleno ->
    ContenidoConsulta(
      estado = estado,
      mensajeVacio = "",
      onReintentar = onReintentar,
      actualizando = actualizando,
      onActualizar = onActualizar,
      modifier = Modifier.padding(relleno),
    ) { resumen ->
      ContenidoResumen(resumen, onVerDetalle, onVerGrafico)
    }
  }
}

@Composable
private fun ContenidoResumen(resumen: ResumenDto, onVerDetalle: () -> Unit, onVerGrafico: () -> Unit) {
  val esc = resumen.escenario
  Column(
      modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Tarjeta {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
          Text("Ventas brutas totales", style = MaterialTheme.typography.labelLarge, color = TextoSecundario)
          Text(
            formatearMoneda(decimalDeApi(resumen.totalVentas), esc.moneda),
            style = MaterialTheme.typography.headlineMedium,
          )
          Insignia(
            texto = if (resumen.cuadra) "Cuadra" else "No cuadra",
            tipo = if (resumen.cuadra) TipoEstado.BIEN else TipoEstado.ERROR,
          )
          if (resumen.tipoCoeficientes == "MANUALES") {
            Insignia("Coeficientes ingresados manualmente", TipoEstado.NEUTRO)
          }
        }
      }
      Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Indicador("Unidades", formatearUnidades(resumen.totalUnidades, esc.unidadMedida), Modifier.weight(1f))
        Indicador(
          "Precio promedio",
          formatearDosDecimales(decimalDeApi(resumen.precioPromedio)),
          Modifier.weight(1f),
          detalle = if (resumen.precioPromedio != null) "${esc.moneda} por unidad" else null,
        )
      }
      Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Indicador("Crecimiento", formatearPorcentaje(decimalDeApi(resumen.crecimiento)), Modifier.weight(1f))
        Indicador(
          "Línea líder",
          resumen.lineaLider?.nombre ?: NO_APLICA,
          Modifier.weight(1f),
          detalle = resumen.lineaLider?.let { formatearMoneda(decimalDeApi(it.ventas), esc.moneda) },
        )
      }
      Tarjeta {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
          Text("Ecuación de tendencia", style = MaterialTheme.typography.labelLarge, color = TextoSecundario)
          Text(resumen.ecuacion, style = MaterialTheme.typography.titleLarge)
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
              "Confiabilidad (R²): ${formatearR2(decimalDeApi(resumen.r2))}",
              style = MaterialTheme.typography.bodyMedium,
            )
          }
          confiabilidad(resumen.confiabilidad)?.let { (texto, tipo) -> Insignia(texto, tipo) }
        }
      }
      Button(onClick = onVerDetalle, modifier = Modifier.fillMaxWidth().height(48.dp)) {
        Text("Ver detalle por línea y período", color = Superficie)
      }
      OutlinedButton(onClick = onVerGrafico, modifier = Modifier.fillMaxWidth().height(48.dp)) {
        Text("Ver gráfico")
      }
    }
}

/** Confiabilidad de la API (C.1) en texto y color; null si la API no la envía. */
fun confiabilidad(valor: String?): Pair<String, TipoEstado>? =
  when (valor) {
    "ALTA" -> "Confiabilidad alta" to TipoEstado.BIEN
    "MEDIA" -> "Confiabilidad media" to TipoEstado.AVISO
    "BAJA" -> "Confiabilidad baja: revise los históricos" to TipoEstado.ERROR
    else -> null
  }

@Preview(name = "Resumen (caso 1)", showSystemUi = true)
@Composable
private fun VistaResumen() {
  TemaProyecSales {
    ResumenScreen(
      nombre = "Caso 1 - Sprint Review",
      // Con los campos de TI-10.3 para ver la confiabilidad (C.1: caso 1, R² 0,9907).
      estado = EstadoConsulta.Contenido(Ejemplo.resumenCaso1.copy(r2 = "0.9907", confiabilidad = "ALTA"), 0),
      actualizando = false,
      onReintentar = {},
      onActualizar = {},
      onVerDetalle = {},
      onVerGrafico = {},
      onAtras = {},
    )
  }
}

@Preview(name = "Resumen: coeficientes manuales", showSystemUi = true)
@Composable
private fun VistaResumenManual() {
  TemaProyecSales {
    ResumenScreen(
      nombre = "Caso 1 - Sprint Review",
      estado = EstadoConsulta.Contenido(Ejemplo.resumenCaso1.copy(tipoCoeficientes = "MANUALES"), 0),
      actualizando = false,
      onReintentar = {},
      onActualizar = {},
      onVerDetalle = {},
      onVerGrafico = {},
      onAtras = {},
    )
  }
}
