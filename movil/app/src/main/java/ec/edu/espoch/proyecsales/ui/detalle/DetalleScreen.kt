package ec.edu.espoch.proyecsales.ui.detalle

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.componentes.TipoEstado
import ec.edu.espoch.proyecsales.ui.escenario.ElementoLeyenda
import ec.edu.espoch.proyecsales.ui.escenario.Pastilla
import ec.edu.espoch.proyecsales.ui.escenario.TextoComparacion
import ec.edu.espoch.proyecsales.ui.escenario.TituloSeccion
import ec.edu.espoch.proyecsales.ui.escenario.abreviar
import ec.edu.espoch.proyecsales.ui.escenario.colorCategoria
import ec.edu.espoch.proyecsales.ui.escenario.diferenciaConAnterior
import ec.edu.espoch.proyecsales.ui.escenario.textoParticipacion
import ec.edu.espoch.proyecsales.ui.grafico.PuntoHistorico
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.BarraHistorica
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.Exito
import ec.edu.espoch.proyecsales.ui.tema.ExitoSuave
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.PrimarioSuave
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.SIN_VALOR
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearMoneda
import ec.edu.espoch.proyecsales.util.formatearUnidades
import ec.edu.espoch.proyecsales.util.nombrePeriodo
import kotlin.math.floor

const val NOTA_PROYECCION_NEGATIVA = "Proyección negativa: no se distribuye"

/**
 * Pestaña Por mes (HU-20 y UI-03): unidades de cada período por línea y el detalle del período
 * elegido. Los totales son los que envía la API. `historicos` puede venir vacío.
 */
@Composable
fun PestanaPorMes(
  vista: VistaDetalle,
  presupuesto: PresupuestoDto,
  historicos: List<PuntoHistorico>,
  onPeriodo: (Int?) -> Unit,
) {
  val esc = vista.escenario
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    Tarjeta {
      Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TituloSeccion("¿Qué se vende en cada período?", "Toca un período proyectado para ver su detalle.")
        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
          if (historicos.isNotEmpty()) ElementoLeyenda(BarraHistorica, "Ya vendido")
          presupuesto.lineas.forEachIndexed { i, linea -> ElementoLeyenda(colorCategoria(i), linea.nombre) }
        }
        BarrasPorMes(historicos, presupuesto, vista.periodoX, onPeriodo)
      }
    }
    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      vista.opciones.forEach { opcion ->
        FilterChip(selected = vista.periodoX == opcion.x, onClick = { onPeriodo(opcion.x) }, label = { Text(opcion.nombre) })
      }
    }
    EncabezadoPeriodo(vista, presupuesto, historicos)
    if (vista.periodoNoValido) {
      Text(
        NOTA_PROYECCION_NEGATIVA,
        color = Aviso,
        style = MaterialTheme.typography.bodyMedium,
        modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
      )
    }
    val masDinero = vista.lineas.takeIf { it.size > 1 }?.maxByOrNull { decimalDeApi(it.valor.ventas) ?: java.math.BigDecimal.ZERO }
    vista.lineas.forEachIndexed { i, linea ->
      FilaLinea(
        indice = i,
        linea = linea,
        masDinero = linea.id == masDinero?.id && linea.valor.valido,
        diferencia = diferenciaLinea(presupuesto, linea.id, vista.periodoX),
        unidad = esc.unidadMedida,
        moneda = esc.moneda,
      )
    }
    TarjetaTotal(vista)
  }
}

/** Nombre del período, "Por vender", sus unidades y la comparación con el anterior. */
@Composable
private fun EncabezadoPeriodo(vista: VistaDetalle, presupuesto: PresupuestoDto, historicos: List<PuntoHistorico>) {
  val esc = vista.escenario
  Column(Modifier.semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(4.dp)) {
    // Título y pastilla en una fila; las unidades debajo, para que el nombre del mes no se corte.
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      Text(
        vista.tituloTotal,
        style = MaterialTheme.typography.titleLarge,
        fontWeight = FontWeight.Bold,
        color = CasiNegro,
        maxLines = 1,
        softWrap = false,
      )
      if (vista.periodoX != null) Pastilla("Por vender", PrimarioSuave, Primario)
    }
    Text(unidades(vista.total, esc.unidadMedida), style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.SemiBold, color = CasiNegro)
    if (vista.periodoX != null) {
      // Se compara con el período anterior: el último vendido o el proyectado previo.
      val puntos =
        historicos.map { it.etiqueta to it.unidades } +
          presupuesto.totalesPorPeriodo.map { nombrePeriodo(it.x, it.etiqueta) to it.unidades }
      val indice = historicos.size + presupuesto.totalesPorPeriodo.indexOfFirst { it.x == vista.periodoX }
      diferenciaConAnterior(puntos, indice)?.let { TextoComparacion(it) }
    }
    Text("Ventas brutas: ${ventas(vista.total, esc.moneda)}", style = MaterialTheme.typography.bodyMedium, color = TextoSecundario)
  }
}

/** Diferencia de una línea con su período proyectado anterior; null en "Total" o el primero. */
private fun diferenciaLinea(presupuesto: PresupuestoDto, lineaId: String, periodoX: Int?) =
  periodoX?.let { x ->
    val linea = presupuesto.lineas.firstOrNull { it.id == lineaId } ?: return@let null
    // Las celdas de cada línea pueden venir sin etiqueta: se usa la del total de ese período.
    val etiquetas = presupuesto.totalesPorPeriodo.associate { it.x to it.etiqueta }
    val puntos = linea.periodos.map { nombrePeriodo(it.x, it.etiqueta ?: etiquetas[it.x]) to it.unidades }
    diferenciaConAnterior(puntos, linea.periodos.indexOfFirst { it.x == x })
  }

@Composable
private fun FilaLinea(
  indice: Int,
  linea: FilaDetalle,
  masDinero: Boolean,
  diferencia: ec.edu.espoch.proyecsales.ui.escenario.Diferencia?,
  unidad: String,
  moneda: String,
) {
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
      Row(verticalAlignment = Alignment.CenterVertically) {
        val color = colorCategoria(indice)
        Box(
          Modifier.size(48.dp).clip(RoundedCornerShape(12.dp)).background(color),
          contentAlignment = Alignment.Center,
        ) {
          Text(textoParticipacion(linea.participacion), style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = textoSobre(color))
        }
        Column(Modifier.weight(1f).padding(horizontal = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(linea.nombre, style = MaterialTheme.typography.titleSmall, color = CasiNegro)
            if (masDinero) Pastilla("Más dinero", ExitoSuave, Exito)
          }
          diferencia?.let { TextoComparacion(it) }
          linea.precio?.let {
            Text("Precio ${formatearMoneda(decimalDeApi(it), moneda)}", style = MaterialTheme.typography.labelSmall, color = TextoSecundario)
          }
        }
        Column(horizontalAlignment = Alignment.End) {
          Text(unidades(linea.valor, unidad), style = MaterialTheme.typography.titleSmall, color = CasiNegro)
          Text(ventas(linea.valor, moneda), style = MaterialTheme.typography.labelSmall, color = TextoSecundario)
        }
      }
      if (linea.subcategorias.isNotEmpty()) {
        HorizontalDivider()
        linea.subcategorias.forEach { sub ->
          Row(Modifier.fillMaxWidth().padding(start = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
              Text(sub.nombre, style = MaterialTheme.typography.bodyMedium, color = CasiNegro)
              Text(
                "${textoParticipacion(sub.participacion)} de la línea" +
                  (sub.precio?.let { " · precio ${formatearMoneda(decimalDeApi(it), moneda)}" } ?: ""),
                style = MaterialTheme.typography.labelSmall,
                color = TextoSecundario,
              )
            }
            Column(horizontalAlignment = Alignment.End) {
              Text(unidades(sub.valor, unidad), style = MaterialTheme.typography.bodyMedium, color = CasiNegro)
              Text(ventas(sub.valor, moneda), style = MaterialTheme.typography.labelSmall, color = TextoSecundario)
            }
          }
        }
      }
    }
  }
}

@Composable
private fun TarjetaTotal(vista: VistaDetalle) {
  val esc = vista.escenario
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
      Text(vista.tituloTotal, style = MaterialTheme.typography.titleMedium)
      Row { Text("Unidades", Modifier.weight(1f), color = TextoSecundario); Text(unidades(vista.total, esc.unidadMedida), fontWeight = FontWeight.SemiBold) }
      Row { Text("Ventas brutas", Modifier.weight(1f), color = TextoSecundario); Text(ventas(vista.total, esc.moneda), fontWeight = FontWeight.SemiBold) }
      if (vista.controles.isNotEmpty()) HorizontalDivider(Modifier.padding(vertical = 4.dp))
      vista.controles.forEach { control ->
        Row(verticalAlignment = Alignment.CenterVertically) {
          Text(control.nombre, style = MaterialTheme.typography.bodySmall, color = TextoSecundario, modifier = Modifier.weight(1f).padding(end = 8.dp))
          Insignia(if (control.cuadra) "Cuadra" else "No cuadra", if (control.cuadra) TipoEstado.BIEN else TipoEstado.ERROR)
        }
      }
    }
  }
}

/** Texto legible sobre un color de categoría: casi negro sobre los claros, blanco sobre los oscuros. */
private fun textoSobre(color: Color): Color {
  val luminancia = 0.2126f * color.red + 0.7152f * color.green + 0.0722f * color.blue
  return if (luminancia > 0.45f) CasiNegro else Superficie
}

private fun unidades(v: ValorMostrado, unidad: String): String =
  if (!v.valido) SIN_VALOR else formatearUnidades(v.unidades, unidad)

private fun ventas(v: ValorMostrado, moneda: String): String =
  if (!v.valido) SIN_VALOR else formatearMoneda(decimalDeApi(v.ventas), moneda)

/**
 * Barras por período: las vendidas en gris y las proyectadas apiladas por línea, en su zona.
 * Tocar una barra proyectada la elige.
 */
@Composable
private fun BarrasPorMes(historicos: List<PuntoHistorico>, presupuesto: PresupuestoDto, elegido: Int?, onPeriodo: (Int?) -> Unit) {
  val medidor = rememberTextMeasurer()
  val estiloValor = MaterialTheme.typography.labelSmall.copy(color = CasiNegro)
  val estiloEtiqueta = MaterialTheme.typography.labelSmall.copy(color = TextoSecundario)
  val estiloElegido = MaterialTheme.typography.labelSmall.copy(color = Superficie, fontWeight = FontWeight.Bold)
  val estiloZona = MaterialTheme.typography.labelSmall.copy(color = TextoSecundario, fontWeight = FontWeight.SemiBold)
  val columnas = remember(historicos, presupuesto) { columnasBarras(historicos, presupuesto) }
  val descripcion =
    remember(columnas) {
      "Unidades por período. " +
        columnas.joinToString(". ") { c ->
          "${c.etiqueta}${if (c.proyectado) ", por vender" else ", vendido"}: ${c.total?.let { formatearEntero(it) } ?: "proyección negativa"}"
        }
    }
  val alElegir by rememberUpdatedState(onPeriodo)
  val anchoColumna = remember { FloatArray(1) }
  Canvas(
    Modifier.fillMaxWidth()
      .height(240.dp)
      .pointerInput(columnas) {
        detectTapGestures { punto ->
          if (anchoColumna[0] > 0f) {
            val columna = columnas.getOrNull(floor(punto.x / anchoColumna[0]).toInt())
            if (columna != null && columna.proyectado) alElegir(columna.x)
          }
        }
      }
      .clearAndSetSemantics { contentDescription = descripcion }
  ) {
    anchoColumna[0] = size.width / columnas.size.coerceAtLeast(1)
    dibujarBarras(columnas, elegido, medidor, estiloValor, estiloEtiqueta, estiloElegido, estiloZona)
  }
}

/** Una columna del gráfico por mes: total y unidades de cada línea (vacío en los vendidos). */
private data class Columna(val x: Int, val etiqueta: String, val proyectado: Boolean, val total: Long?, val partes: List<Long>)

private fun columnasBarras(historicos: List<PuntoHistorico>, presupuesto: PresupuestoDto): List<Columna> =
  historicos.map { Columna(it.x, it.etiqueta, false, it.unidades, emptyList()) } +
    presupuesto.totalesPorPeriodo.map { periodo ->
      Columna(
        x = periodo.x,
        etiqueta = nombrePeriodo(periodo.x, periodo.etiqueta),
        proyectado = true,
        total = periodo.unidades,
        partes = presupuesto.lineas.map { linea -> linea.periodos.firstOrNull { it.x == periodo.x }?.unidades ?: 0L },
      )
    }

private fun DrawScope.dibujarBarras(
  columnas: List<Columna>,
  elegido: Int?,
  medidor: TextMeasurer,
  estiloValor: TextStyle,
  estiloEtiqueta: TextStyle,
  estiloElegido: TextStyle,
  estiloZona: TextStyle,
) {
  if (columnas.isEmpty()) return
  val ancho = size.width / columnas.size
  val altoTexto = medidor.measure("0", estiloValor).size.height.toFloat()
  val arriba = altoTexto * 2 + 10.dp.toPx() // título de zona y valor
  val abajo = size.height - altoTexto - 14.dp.toPx() // etiqueta del período
  val maximo = columnas.mapNotNull { it.total }.maxOrNull()?.takeIf { it > 0 } ?: 1L
  val alto = abajo - arriba
  val separacion = 2.dp.toPx()

  // Zona "Por vender" con fondo azul suave y su título.
  val primeraProyectada = columnas.indexOfFirst { it.proyectado }
  if (primeraProyectada >= 0) {
    drawRoundRect(
      PrimarioSuave,
      topLeft = Offset(primeraProyectada * ancho, 0f),
      size = Size(size.width - primeraProyectada * ancho, size.height),
      cornerRadius = CornerRadius(12.dp.toPx()),
    )
    val titulo = medidor.measure("Por vender", estiloZona)
    drawText(titulo, topLeft = Offset(primeraProyectada * ancho + (size.width - primeraProyectada * ancho - titulo.size.width) / 2, 4.dp.toPx()))
  }
  if (primeraProyectada != 0) {
    val fin = if (primeraProyectada < 0) size.width else primeraProyectada * ancho
    val titulo = medidor.measure("Ya vendido", estiloZona)
    drawText(titulo, topLeft = Offset((fin - titulo.size.width) / 2, 4.dp.toPx()))
  }

  val anchoBarra = (ancho * 0.56f).coerceAtMost(36.dp.toPx())
  columnas.forEachIndexed { i, columna ->
    val centro = ancho * i + ancho / 2
    val izquierda = centro - anchoBarra / 2
    val total = columna.total
    if (total != null && total > 0) {
      val altoTotal = alto * total / maximo
      if (!columna.proyectado) {
        drawRoundRect(BarraHistorica, Offset(izquierda, abajo - altoTotal), Size(anchoBarra, altoTotal), CornerRadius(4.dp.toPx()))
      } else {
        // Apiladas de abajo hacia arriba, separadas por un espacio del color del fondo.
        var base = abajo
        columna.partes.forEachIndexed { linea, unidades ->
          if (unidades > 0) {
            val altoParte = alto * unidades / maximo
            drawRect(colorCategoria(linea), Offset(izquierda, base - altoParte + separacion / 2), Size(anchoBarra, (altoParte - separacion).coerceAtLeast(1f)))
            base -= altoParte
          }
        }
      }
      val valor = medidor.measure(formatearEntero(total), estiloValor)
      drawText(valor, topLeft = Offset(centro - valor.size.width / 2, abajo - altoTotal - valor.size.height - 4.dp.toPx()))
    } else {
      val guion = medidor.measure(SIN_VALOR, estiloValor)
      drawText(guion, topLeft = Offset(centro - guion.size.width / 2, abajo - guion.size.height - 4.dp.toPx()))
    }
    // Etiqueta abreviada; la del período elegido, en una pastilla oscura.
    val texto = abreviar(columna.etiqueta)
    if (columna.x == elegido && columna.proyectado) {
      val medida = medidor.measure(texto, estiloElegido)
      val relleno = 6.dp.toPx()
      drawRoundRect(
        CasiNegro,
        topLeft = Offset(centro - medida.size.width / 2 - relleno, abajo + 5.dp.toPx()),
        size = Size(medida.size.width + relleno * 2, medida.size.height + 4.dp.toPx()),
        cornerRadius = CornerRadius(50f),
      )
      drawText(medida, topLeft = Offset(centro - medida.size.width / 2, abajo + 7.dp.toPx()))
    } else {
      val medida = medidor.measure(texto, estiloEtiqueta)
      drawText(medida, topLeft = Offset(centro - medida.size.width / 2, abajo + 7.dp.toPx()))
    }
  }
  drawLine(CasiNegro.copy(alpha = 0.2f), Offset(0f, abajo), Offset(size.width, abajo), 1.dp.toPx())
}
