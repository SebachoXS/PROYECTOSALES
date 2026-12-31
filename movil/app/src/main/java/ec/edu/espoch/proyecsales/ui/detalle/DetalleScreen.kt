package ec.edu.espoch.proyecsales.ui.detalle

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.PeriodoValorDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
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
import ec.edu.espoch.proyecsales.util.nombrePeriodo

/** Valor que se muestra para una línea o subcategoría: un período o el total. */
data class ValorMostrado(val unidades: Long?, val ventas: String?, val valido: Boolean)

/** null = "Total"; si no, la x del período elegido. */
fun valorDe(periodos: List<PeriodoValorDto>, totalUnidades: Long, totalVentas: String, x: Int?): ValorMostrado {
  if (x == null) return ValorMostrado(totalUnidades, totalVentas, valido = true)
  val periodo = periodos.firstOrNull { it.x == x }
  val valido = periodo?.unidades != null
  return ValorMostrado(periodo?.unidades, periodo?.ventas, valido)
}

/** Detalle por línea, subcategoría y período (C.3). Muestra los totales tal como los envía la API. */
@Composable
fun DetalleScreen(presupuesto: PresupuestoDto, onAtras: () -> Unit, modifier: Modifier = Modifier) {
  val esc = presupuesto.escenario
  var periodoX by rememberSaveable { mutableStateOf<Int?>(null) }
  val periodoElegido = presupuesto.totalesPorPeriodo.firstOrNull { it.x == periodoX }

  Scaffold(
    modifier = modifier,
    topBar = { BarraSuperior(titulo = "Detalle", subtitulo = "${esc.empresa} · ${esc.nombre}", onAtras = onAtras) },
  ) { relleno ->
    LazyColumn(
      modifier = Modifier.fillMaxSize().padding(relleno),
      contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      item {
        Row(
          modifier = Modifier.horizontalScroll(rememberScrollState()),
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          FilterChip(selected = periodoX == null, onClick = { periodoX = null }, label = { Text("Total") })
          presupuesto.totalesPorPeriodo.forEach { p ->
            FilterChip(
              selected = periodoX == p.x,
              onClick = { periodoX = p.x },
              label = { Text(nombrePeriodo(p.x, p.etiqueta)) },
            )
          }
        }
      }
      if (periodoElegido != null && periodoElegido.unidades == null) {
        item {
          Text("Proyección negativa: no se distribuye", color = Aviso, style = MaterialTheme.typography.bodyMedium)
        }
      }
      items(presupuesto.lineas, key = { it.id }) { linea ->
        val valor = valorDe(linea.periodos, linea.totalUnidades, linea.totalVentas, periodoX)
        Tarjeta {
          Column {
            Text(linea.nombre, style = MaterialTheme.typography.titleMedium)
            val precio =
              if (linea.subcategorias.isEmpty()) {
                " · precio ${formatearMoneda(decimalDeApi(linea.precio), esc.moneda)}"
              } else {
                "" // C.1: con subcategorías el precio de la línea no se usa.
              }
            Text(
              "Participación ${porcentaje(linea.participacion)}$precio",
              style = MaterialTheme.typography.bodySmall,
              color = TextoSecundario,
            )
            HorizontalDivider(Modifier.padding(vertical = 8.dp))
            FilaDato("Unidades", unidades(valor, esc.unidadMedida))
            FilaDato("Ventas", ventas(valor, esc.moneda))
            linea.subcategorias.forEach { sub ->
              val v = valorDe(sub.periodos, sub.totalUnidades, sub.totalVentas, periodoX)
              Column(Modifier.padding(start = 12.dp, top = 8.dp)) {
                Text(
                  "${sub.nombre} · ${porcentaje(sub.participacion)} · precio " +
                    formatearMoneda(decimalDeApi(sub.precio), esc.moneda),
                  style = MaterialTheme.typography.labelLarge,
                )
                FilaDato("Unidades", unidades(v, esc.unidadMedida))
                FilaDato("Ventas", ventas(v, esc.moneda))
              }
            }
          }
        }
      }
      item {
        val total =
          if (periodoElegido == null) {
            ValorMostrado(presupuesto.totalUnidades, presupuesto.totalVentas, true)
          } else {
            ValorMostrado(periodoElegido.unidades, periodoElegido.ventas, periodoElegido.unidades != null)
          }
        Tarjeta {
          Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            val titulo = periodoElegido?.let { nombrePeriodo(it.x, it.etiqueta) } ?: "Total del presupuesto"
            Text(titulo, style = MaterialTheme.typography.titleMedium)
            FilaDato("Unidades", unidades(total, esc.unidadMedida), enfasis = true)
            FilaDato("Ventas brutas", ventas(total, esc.moneda), enfasis = true)
            HorizontalDivider(Modifier.padding(vertical = 6.dp))
            presupuesto.controles.forEach { control ->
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
}

private fun porcentaje(texto: String): String =
  decimalDeApi(texto)?.let { formatearDecimal(it, 2) + " %" } ?: SIN_VALOR

private fun unidades(v: ValorMostrado, unidad: String): String =
  if (!v.valido) SIN_VALOR else formatearUnidades(v.unidades, unidad)

private fun ventas(v: ValorMostrado, moneda: String): String =
  if (!v.valido) SIN_VALOR else formatearMoneda(decimalDeApi(v.ventas), moneda)

@Preview(name = "Detalle (caso 1)", showSystemUi = true)
@Composable
private fun VistaDetalle() {
  TemaProyecSales { DetalleScreen(Ejemplo.presupuestoCaso1, onAtras = {}) }
}

@Preview(name = "Detalle (caso 3, subcategorías)", showSystemUi = true)
@Composable
private fun VistaDetalleSubcategorias() {
  TemaProyecSales { DetalleScreen(Ejemplo.presupuestoCaso3, onAtras = {}) }
}
