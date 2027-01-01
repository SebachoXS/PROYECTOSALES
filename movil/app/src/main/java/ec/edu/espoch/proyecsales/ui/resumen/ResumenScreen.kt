package ec.edu.espoch.proyecsales.ui.resumen

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.PeriodoValorDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.ui.componentes.Indicador
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.componentes.TipoEstado
import ec.edu.espoch.proyecsales.ui.escenario.TarjetaDestacada
import ec.edu.espoch.proyecsales.ui.escenario.TituloSeccion
import ec.edu.espoch.proyecsales.ui.escenario.enFrase
import ec.edu.espoch.proyecsales.ui.escenario.textoRango
import ec.edu.espoch.proyecsales.ui.escenario.textosConfiabilidad
import ec.edu.espoch.proyecsales.ui.tema.AzulClaro
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.ExitoClaro
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.SIN_VALOR
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearDecimal
import ec.edu.espoch.proyecsales.util.formatearDosDecimales
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearMoneda
import ec.edu.espoch.proyecsales.util.formatearR2
import ec.edu.espoch.proyecsales.util.formatearUnidades
import ec.edu.espoch.proyecsales.util.nombrePeriodo
import ec.edu.espoch.proyecsales.util.NO_APLICA

/**
 * Pestaña Resumen (C.3 y UI-03): la cifra principal, las ventas de cada período y los datos
 * clave. Solo muestra lo que envía la API. `presupuesto` puede faltar mientras carga.
 */
@Composable
fun PestanaResumen(resumen: ResumenDto, presupuesto: PresupuestoDto?) {
  val esc = resumen.escenario
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    TarjetaPrincipal(resumen, presupuesto)
    if (presupuesto != null) {
      Tarjeta {
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
          TituloSeccion("¿Cuánto se venderá en cada período?", "Ventas brutas en ${esc.moneda}.")
          BarrasVentas(presupuesto.totalesPorPeriodo, esc.unidadMedida)
        }
      }
    }
    TituloSeccion("Datos clave")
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
      Indicador(
        "Línea que más vende",
        resumen.lineaLider?.nombre ?: NO_APLICA,
        Modifier.weight(1f),
        detalle = resumen.lineaLider?.let { formatearMoneda(decimalDeApi(it.ventas), esc.moneda) },
      )
      Indicador(
        "Confiabilidad (R²)",
        formatearR2(decimalDeApi(resumen.r2)),
        Modifier.weight(1f),
        detalle = resumen.confiabilidad?.let { textosConfiabilidad(it).nivel },
      )
    }
    Tarjeta {
      Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Ecuación de tendencia", style = MaterialTheme.typography.labelLarge, color = TextoSecundario)
        Text(resumen.ecuacion, style = MaterialTheme.typography.titleLarge)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
          confiabilidad(resumen.confiabilidad)?.let { (texto, tipo) -> Insignia(texto, tipo) }
          Insignia(
            texto = if (resumen.cuadra) "Cuadra" else "No cuadra",
            tipo = if (resumen.cuadra) TipoEstado.BIEN else TipoEstado.ERROR,
          )
          if (resumen.tipoCoeficientes == "MANUALES") Insignia("Coeficientes ingresados manualmente", TipoEstado.NEUTRO)
        }
      }
    }
  }
}

/** Cifra principal: ventas brutas del horizonte, crecimiento y unidades. */
@Composable
private fun TarjetaPrincipal(resumen: ResumenDto, presupuesto: PresupuestoDto?) {
  val esc = resumen.escenario
  val periodos = presupuesto?.totalesPorPeriodo.orEmpty()
  val primero = periodos.firstOrNull()?.let { nombrePeriodo(it.x, it.etiqueta) }
  val ultimo = periodos.lastOrNull()?.let { nombrePeriodo(it.x, it.etiqueta) }
  TarjetaDestacada {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
      Text(
        "VENTAS BRUTAS ESPERADAS",
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
        color = Superficie.copy(alpha = 0.6f),
      )
      Row(verticalAlignment = Alignment.Bottom) {
        Text(
          decimalDeApi(resumen.totalVentas)?.let { formatearDecimal(it, 2) } ?: NO_APLICA,
          style = MaterialTheme.typography.displaySmall,
          fontWeight = FontWeight.Bold,
          color = Superficie,
        )
        Text(
          " ${esc.moneda}",
          style = MaterialTheme.typography.titleMedium,
          color = Superficie.copy(alpha = 0.8f),
          modifier = Modifier.padding(bottom = 6.dp),
        )
      }
      Text(
        "${textoRango(primero, ultimo)} · ${formatearUnidades(resumen.totalUnidades, esc.unidadMedida)}",
        style = MaterialTheme.typography.bodyMedium,
        color = Superficie.copy(alpha = 0.75f),
      )
      textoCrecimiento(resumen.crecimiento)?.let { (texto, sube) ->
        HorizontalDivider(Modifier.padding(vertical = 8.dp), color = Superficie.copy(alpha = 0.12f))
        Row(verticalAlignment = Alignment.CenterVertically) {
          Column(Modifier.weight(1f)) {
            Text("Crecimiento", style = MaterialTheme.typography.labelMedium, color = Superficie.copy(alpha = 0.6f))
            Text(
              explicacionCrecimiento(primero, ultimo),
              style = MaterialTheme.typography.bodySmall,
              color = Superficie.copy(alpha = 0.75f),
            )
          }
          Text(texto, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = if (sube) ExitoClaro else AzulClaro)
        }
      }
    }
  }
}

/** "↑ 12,90 %" (true si sube); null si la API no lo envía. */
fun textoCrecimiento(crecimiento: String?): Pair<String, Boolean>? {
  val valor = decimalDeApi(crecimiento) ?: return null
  return when (valor.signum()) {
    1 -> "↑ ${formatearDecimal(valor, 2)} %" to true
    -1 -> "↓ ${formatearDecimal(valor.abs(), 2)} %" to false
    else -> "0 %" to false
  }
}

/** Qué compara el crecimiento de la API: ventas del último período frente al primero. */
fun explicacionCrecimiento(primero: String?, ultimo: String?): String =
  if (primero == null || ultimo == null || primero == ultimo) {
    "Último período frente al primero"
  } else {
    "Ventas de ${enFrase(ultimo)} frente a ${enFrase(primero)}"
  }

/** Barras con las ventas de cada período; los no válidos muestran "—". */
@Composable
private fun BarrasVentas(periodos: List<PeriodoValorDto>, unidad: String) {
  val maximo = periodos.mapNotNull { decimalDeApi(it.ventas)?.toFloat() }.maxOrNull()?.takeIf { it > 0f } ?: 1f
  val altoMaximo = 140.dp
  val pocas = periodos.size <= 4
  Row(
    modifier = if (pocas) Modifier.fillMaxWidth() else Modifier.horizontalScroll(rememberScrollState()),
    horizontalArrangement = Arrangement.spacedBy(10.dp),
    verticalAlignment = Alignment.Bottom,
  ) {
    periodos.forEach { periodo ->
      val ventas = decimalDeApi(periodo.ventas)
      val nombre = nombrePeriodo(periodo.x, periodo.etiqueta)
      val alto: Dp = ventas?.let { (altoMaximo * (it.toFloat() / maximo)).coerceAtLeast(4.dp) } ?: 0.dp
      val descripcion =
        "$nombre: " + (ventas?.let { "${formatearDecimal(it, 2)} en ventas, ${formatearUnidades(periodo.unidades, unidad)}" } ?: "proyección negativa")
      Column(
        modifier = (if (pocas) Modifier.weight(1f) else Modifier.width(84.dp)).semantics(mergeDescendants = true) {
          contentDescription = descripcion
        },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp),
      ) {
        // El importe va justo encima de su barra.
        Spacer(Modifier.height(altoMaximo - alto))
        Text(
          ventas?.let { formatearDecimal(it, 2) } ?: SIN_VALOR,
          style = MaterialTheme.typography.labelSmall,
          color = CasiNegro,
          textAlign = TextAlign.Center,
        )
        Box(
          Modifier.fillMaxWidth(0.72f)
            .height(alto)
            .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
            .background(Primario)
        )
        HorizontalDivider(color = CasiNegro.copy(alpha = 0.2f))
        Text(nombre, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = CasiNegro)
        Text(
          periodo.unidades?.let { "${formatearEntero(it)} $unidad" } ?: SIN_VALOR,
          style = MaterialTheme.typography.labelSmall,
          color = TextoSecundario,
        )
      }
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
