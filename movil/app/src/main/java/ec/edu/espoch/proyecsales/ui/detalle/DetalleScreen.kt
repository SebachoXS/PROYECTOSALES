package ec.edu.espoch.proyecsales.ui.detalle

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.FilaDato
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.componentes.TipoEstado
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.SIN_VALOR
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearDecimal
import ec.edu.espoch.proyecsales.util.formatearMoneda
import ec.edu.espoch.proyecsales.util.formatearUnidades

const val NOTA_PROYECCION_NEGATIVA = "Proyección negativa: no se distribuye"

/**
 * Detalle por línea, subcategoría y período (C.3). Muestra los totales tal como los envía la API.
 * `nombre` es el del escenario elegido, para el subtítulo mientras carga.
 */
@Composable
fun DetalleScreen(
  nombre: String,
  estado: EstadoConsulta<VistaDetalle>,
  actualizando: Boolean,
  onPeriodo: (Int?) -> Unit,
  onReintentar: () -> Unit,
  onActualizar: () -> Unit,
  onAtras: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val escenario = (estado as? EstadoConsulta.Contenido)?.datos?.escenario
  Scaffold(
    modifier = modifier,
    topBar = {
      BarraSuperior(
        titulo = "Detalle",
        subtitulo = escenario?.let { "${it.empresa} · ${it.nombre}" } ?: nombre,
        onAtras = onAtras,
      )
    },
  ) { relleno ->
    ContenidoConsulta(
      estado = estado,
      mensajeVacio = "",
      onReintentar = onReintentar,
      actualizando = actualizando,
      onActualizar = onActualizar,
      modifier = Modifier.padding(relleno),
    ) { vista ->
      ContenidoDetalle(vista, onPeriodo)
    }
  }
}

@Composable
private fun ContenidoDetalle(vista: VistaDetalle, onPeriodo: (Int?) -> Unit) {
  val esc = vista.escenario
  LazyColumn(
    modifier = Modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item {
      Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        vista.opciones.forEach { opcion ->
          FilterChip(
            selected = vista.periodoX == opcion.x,
            onClick = { onPeriodo(opcion.x) },
            label = { Text(opcion.nombre) },
          )
        }
      }
    }
    if (vista.periodoNoValido) {
      item {
        Text(
          NOTA_PROYECCION_NEGATIVA,
          color = Aviso,
          style = MaterialTheme.typography.bodyMedium,
          modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
      }
    }
    items(vista.lineas, key = { it.id }) { linea ->
      Tarjeta {
        Column {
          Text(linea.nombre, style = MaterialTheme.typography.titleMedium)
          Text(descripcion(linea, esc.moneda), style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
          HorizontalDivider(Modifier.padding(vertical = 8.dp))
          FilaDato("Unidades", unidades(linea.valor, esc.unidadMedida))
          FilaDato("Ventas", ventas(linea.valor, esc.moneda))
          linea.subcategorias.forEach { sub ->
            Column(Modifier.padding(start = 12.dp, top = 8.dp)) {
              Text(sub.nombre, style = MaterialTheme.typography.labelLarge)
              Text(descripcion(sub, esc.moneda), style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
              FilaDato("Unidades", unidades(sub.valor, esc.unidadMedida))
              FilaDato("Ventas", ventas(sub.valor, esc.moneda))
            }
          }
        }
      }
    }
    item {
      Tarjeta {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
          Text(vista.tituloTotal, style = MaterialTheme.typography.titleMedium)
          FilaDato("Unidades", unidades(vista.total, esc.unidadMedida), enfasis = true)
          FilaDato("Ventas brutas", ventas(vista.total, esc.moneda), enfasis = true)
          if (vista.controles.isNotEmpty()) HorizontalDivider(Modifier.padding(vertical = 6.dp))
          vista.controles.forEach { control ->
            Column(Modifier.padding(vertical = 2.dp)) {
              Text(control.nombre, style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
              Insignia(
                if (control.cuadra) "Cuadra" else "No cuadra",
                if (control.cuadra) TipoEstado.BIEN else TipoEstado.ERROR,
              )
            }
          }
        }
      }
    }
  }
}

/** "Participación 45,00 % · precio 38,00 USD"; sin precio en una línea con subcategorías. */
private fun descripcion(fila: FilaDetalle, moneda: String): String {
  val participacion = decimalDeApi(fila.participacion)?.let { formatearDecimal(it, 2) + " %" } ?: SIN_VALOR
  val precio = fila.precio?.let { " · precio " + formatearMoneda(decimalDeApi(it), moneda) }.orEmpty()
  return "Participación $participacion$precio"
}

private fun unidades(v: ValorMostrado, unidad: String): String =
  if (!v.valido) SIN_VALOR else formatearUnidades(v.unidades, unidad)

private fun ventas(v: ValorMostrado, moneda: String): String =
  if (!v.valido) SIN_VALOR else formatearMoneda(decimalDeApi(v.ventas), moneda)

@Composable
private fun VistaPrevia(vista: VistaDetalle) {
  TemaProyecSales {
    DetalleScreen(vista.escenario.nombre, EstadoConsulta.Contenido(vista, 0), false, {}, {}, {}, {})
  }
}

@Preview(name = "Detalle (caso 1, total)", showSystemUi = true)
@Composable
private fun VistaDetalleTotal() {
  VistaPrevia(vistaDetalle(Ejemplo.presupuestoCaso1, null))
}

@Preview(name = "Detalle (caso 3, junio)", showSystemUi = true)
@Composable
private fun VistaDetalleSubcategorias() {
  VistaPrevia(vistaDetalle(Ejemplo.presupuestoCaso3, 6))
}
