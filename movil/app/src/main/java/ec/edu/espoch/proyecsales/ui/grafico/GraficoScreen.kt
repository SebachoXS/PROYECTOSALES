package ec.edu.espoch.proyecsales.ui.grafico

import android.content.res.Configuration
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.FilaDato
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.escenario.Pastilla
import ec.edu.espoch.proyecsales.ui.escenario.TextoComparacion
import ec.edu.espoch.proyecsales.ui.escenario.TituloSeccion
import ec.edu.espoch.proyecsales.ui.escenario.colorCategoria
import ec.edu.espoch.proyecsales.ui.escenario.diferenciaConAnterior
import ec.edu.espoch.proyecsales.ui.escenario.enFrase
import ec.edu.espoch.proyecsales.ui.escenario.fracciones
import ec.edu.espoch.proyecsales.ui.escenario.textoParticipacion
import ec.edu.espoch.proyecsales.ui.resumen.confiabilidad
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.Borde
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.EjeGrafico
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.Exito
import ec.edu.espoch.proyecsales.ui.tema.Fondo
import ec.edu.espoch.proyecsales.ui.tema.Rejilla
import ec.edu.espoch.proyecsales.ui.tema.SerieHistorica
import ec.edu.espoch.proyecsales.ui.tema.SerieNoValida
import ec.edu.espoch.proyecsales.ui.tema.SerieProyeccion
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.SIN_VALOR
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearDecimal
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearMoneda
import ec.edu.espoch.proyecsales.util.formatearR2
import ec.edu.espoch.proyecsales.util.formatearUnidades
import kotlin.math.floor

/** Mensaje cuando la API no envía los históricos (servidor anterior a TI-10.3). */
const val SIN_HISTORICOS =
  "El servidor no envió las ventas históricas, así que no se puede dibujar el gráfico. " +
    "La proyección está en la pestaña Por mes."

/**
 * Pestaña Gráficos (HU-21 y UI-03): el gráfico de tendencia con el valor del período tocado,
 * la participación de cada línea y la ecuación. `presupuesto` puede faltar mientras carga.
 */
@Composable
fun PestanaGraficos(vista: VistaGrafico, presupuesto: PresupuestoDto?) {
  val configuracion = LocalConfiguration.current
  val horizontal = configuracion.orientation == Configuration.ORIENTATION_LANDSCAPE
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    vista.advertencias.forEach { Text(it, style = MaterialTheme.typography.bodyMedium, color = Aviso) }
    if (vista.tieneHistoricos) {
      TarjetaTendencia(vista, altoHorizontal = if (horizontal) (configuracion.screenHeightDp - 240).coerceAtLeast(160).dp else null)
    } else {
      Tarjeta { Text(SIN_HISTORICOS, style = MaterialTheme.typography.bodyLarge, color = TextoSecundario) }
    }
    if (presupuesto != null && presupuesto.lineas.isNotEmpty()) TarjetaParticipacion(presupuesto)
    TarjetaEcuacion(vista)
    if (vista.tieneHistoricos) TarjetaValores(vista)
  }
}

/** Gráfico de tendencia con el valor del período elegido arriba (al tocar el gráfico). */
@Composable
private fun TarjetaTendencia(vista: VistaGrafico, altoHorizontal: Dp?) {
  val puntos =
    remember(vista) {
      vista.historicos.map { it.etiqueta to it.unidades } +
        vista.proyectados.map { p -> p.etiqueta to p.unidades.takeIf { p.valida } }
    }
  val xs = remember(vista) { vista.historicos.map { it.x } + vista.proyectados.map { it.x } }
  // Por defecto, el primer período proyectado.
  var indice by rememberSaveable(vista) { mutableIntStateOf(vista.historicos.size.coerceAtMost(xs.lastIndex)) }
  val (etiqueta, valor) = puntos[indice]
  val proyectado = indice >= vista.historicos.size
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
      TituloSeccion("¿Cuánto se va a vender?", "Toca un período del gráfico para ver su valor.")
      Column(Modifier.semantics(mergeDescendants = true) {}) {
        Row(verticalAlignment = Alignment.Bottom) {
          Text(valor?.let { formatearEntero(it) } ?: SIN_VALOR, style = MaterialTheme.typography.headlineMedium, color = CasiNegro)
          Text(
            " ${vista.escenario.unidadMedida}",
            style = MaterialTheme.typography.titleSmall,
            color = TextoSecundario,
            modifier = Modifier.padding(bottom = 4.dp),
          )
        }
        Text(
          when {
            valor == null -> "Proyección negativa en ${enFrase(etiqueta)}: no se distribuye."
            proyectado -> "Se espera vender en ${enFrase(etiqueta)}."
            else -> "Se vendió en ${enFrase(etiqueta)}."
          },
          style = MaterialTheme.typography.bodySmall,
          color = TextoSecundario,
        )
        diferenciaConAnterior(puntos, indice)?.let { TextoComparacion(it) }
      }
      val seleccionar: (Int) -> Unit = { x -> xs.indexOf(x).takeIf { it >= 0 }?.let { indice = it } }
      if (altoHorizontal != null) {
        GraficoTendencia(vista, Modifier.fillMaxWidth().height(altoHorizontal), xs[indice], seleccionar)
      } else {
        BoxWithConstraints {
          val alto = (maxWidth * 0.78f).coerceIn(220.dp, 380.dp)
          GraficoTendencia(vista, Modifier.fillMaxWidth().height(alto), xs[indice], seleccionar)
        }
      }
      Leyenda(vista)
    }
  }
}

/** Participación de cada línea en unidades o en dinero, con una dona. */
@Composable
private fun TarjetaParticipacion(presupuesto: PresupuestoDto) {
  var enDinero by rememberSaveable { mutableStateOf(false) }
  val esc = presupuesto.escenario
  val lineas = presupuesto.lineas
  val lider = lineas.maxByOrNull { it.totalUnidades }
  val valores = lineas.map { if (enDinero) decimalDeApi(it.totalVentas)?.toLong() ?: 0L else it.totalUnidades }
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
      TituloSeccion(
        "¿Qué se venderá más?",
        lider?.let { "${it.nombre}: ${textoParticipacion(it.participacion).removeSuffix(" %")} de cada 100 ${esc.unidadMedida}." },
      )
      Selector(
        opciones = listOf(esc.unidadMedida.replaceFirstChar { it.uppercase() }, "Dinero"),
        elegida = if (enDinero) 1 else 0,
        onElegir = { enDinero = it == 1 },
      )
      Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(contentAlignment = Alignment.Center) {
          Dona(
            fracciones = fracciones(valores),
            descripcion =
              "Participación por línea: " +
                lineas.joinToString(", ") {
                  if (enDinero) "${it.nombre} ${formatearMoneda(decimalDeApi(it.totalVentas), esc.moneda)}"
                  else "${it.nombre} ${textoParticipacion(it.participacion)}"
                },
          )
          Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
              if (enDinero) formatearDecimal(decimalDeApi(presupuesto.totalVentas) ?: java.math.BigDecimal.ZERO, 0)
              else formatearEntero(presupuesto.totalUnidades),
              style = MaterialTheme.typography.titleMedium,
              color = CasiNegro,
            )
            Text(if (enDinero) esc.moneda else esc.unidadMedida, style = MaterialTheme.typography.labelSmall, color = TextoSecundario)
          }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          lineas.forEachIndexed { i, linea ->
            Row(verticalAlignment = Alignment.CenterVertically) {
              Box(Modifier.size(12.dp).clip(CircleShape).background(colorCategoria(i)))
              Column(Modifier.weight(1f).padding(start = 8.dp)) {
                Text(linea.nombre, style = MaterialTheme.typography.bodyMedium, color = CasiNegro)
                Text(
                  if (enDinero) "${formatearEntero(linea.totalUnidades)} ${esc.unidadMedida}"
                  else formatearMoneda(decimalDeApi(linea.totalVentas), esc.moneda),
                  style = MaterialTheme.typography.labelSmall,
                  color = TextoSecundario,
                )
              }
              Text(
                if (enDinero) formatearDecimal(decimalDeApi(linea.totalVentas) ?: java.math.BigDecimal.ZERO, 2)
                else textoParticipacion(linea.participacion),
                style = MaterialTheme.typography.labelLarge,
                color = CasiNegro,
              )
            }
          }
        }
      }
    }
  }
}

/** Dos o más opciones; la elegida va en casi negro (como la referencia de diseño). */
@Composable
fun Selector(opciones: List<String>, elegida: Int, onElegir: (Int) -> Unit) {
  Row(
    Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Fondo).padding(4.dp),
    horizontalArrangement = Arrangement.spacedBy(4.dp),
  ) {
    opciones.forEachIndexed { i, texto ->
      val activa = i == elegida
      Box(
        Modifier.weight(1f)
          .clip(RoundedCornerShape(10.dp))
          .background(if (activa) CasiNegro else Fondo)
          .selectable(selected = activa, role = Role.Tab) { onElegir(i) }
          .padding(vertical = 10.dp),
        contentAlignment = Alignment.Center,
      ) {
        Text(texto, style = MaterialTheme.typography.labelLarge, color = if (activa) Superficie else CasiNegro)
      }
    }
  }
}

/** Dona con una porción por línea, separadas por un espacio del color de la tarjeta. */
@Composable
private fun Dona(fracciones: List<Float>, descripcion: String) {
  Canvas(Modifier.size(140.dp).clearAndSetSemantics { contentDescription = descripcion }) {
    val grosor = 22.dp.toPx()
    val separacion = if (fracciones.count { it > 0f } > 1) 2f else 0f
    var inicio = -90f
    fracciones.forEachIndexed { i, fraccion ->
      val barrido = fraccion * 360f
      if (barrido > 0f) {
        drawArc(
          color = colorCategoria(i),
          startAngle = inicio + separacion / 2,
          sweepAngle = (barrido - separacion).coerceAtLeast(0.5f),
          useCenter = false,
          topLeft = Offset(grosor / 2, grosor / 2),
          size = Size(size.width - grosor, size.height - grosor),
          style = Stroke(grosor),
        )
      }
      inicio += barrido
    }
  }
}

@Composable
private fun TarjetaEcuacion(vista: VistaGrafico) {
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
      Text("Ecuación de tendencia", style = MaterialTheme.typography.labelLarge, color = TextoSecundario)
      Text(vista.ecuacion, style = MaterialTheme.typography.titleLarge)
      Text(
        "Confiabilidad (R²): ${formatearR2(decimalDeApi(vista.r2))}",
        style = MaterialTheme.typography.bodyMedium,
      )
      confiabilidad(vista.confiabilidad)?.let { (texto, tipo) -> Insignia(texto, tipo) }
    }
  }
}

/** Los valores exactos del gráfico en texto (también para quien no ve el dibujo). */
@Composable
private fun TarjetaValores(vista: VistaGrafico) {
  val unidad = vista.escenario.unidadMedida
  val forma = RoundedCornerShape(12.dp)
  Tarjeta {
    Column {
      Text("Valores del gráfico", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
      Text(
        "Unidades de cada período y cuánto cambian frente al anterior.",
        style = MaterialTheme.typography.bodySmall,
        color = TextoSecundario,
      )
      Spacer(Modifier.height(12.dp))
      Column(Modifier.fillMaxWidth().clip(forma).border(1.dp, Borde, forma)) {
        FilaTabla(Modifier.background(Fondo)) {
          Celda("Período", PESO_PERIODO, encabezado = true)
          Celda("Tipo", PESO_TIPO, encabezado = true)
          Celda(unidad.replaceFirstChar { it.uppercase() }, PESO_UNIDADES, encabezado = true, alFinal = true)
          Celda("Cambio", PESO_CAMBIO, encabezado = true, alFinal = true)
        }
        filasValores(vista).forEach { fila ->
          HorizontalDivider(color = Borde)
          FilaTabla(if (fila.proyeccion) Modifier.background(SerieProyeccion.copy(alpha = 0.05f)) else Modifier) {
            Celda(fila.periodo, PESO_PERIODO)
            Box(Modifier.weight(PESO_TIPO)) {
              if (fila.proyeccion) {
                Pastilla("Proyección", SerieProyeccion.copy(alpha = 0.14f), CasiNegro)
              } else {
                Pastilla("Real", Fondo, TextoSecundario)
              }
            }
            Celda(fila.unidades?.let { formatearEntero(it) } ?: SIN_VALOR, PESO_UNIDADES, alFinal = true, negrita = true)
            Celda(
              textoCambio(fila.cambio),
              PESO_CAMBIO,
              alFinal = true,
              color =
                when {
                  fila.cambio == null || fila.cambio == 0L -> TextoSecundario
                  fila.cambio > 0 -> Exito
                  else -> ErrorRojo
                },
            )
          }
        }
      }
    }
  }
}

private const val PESO_PERIODO = 1.25f
private const val PESO_TIPO = 1.3f
private const val PESO_UNIDADES = 1.15f
private const val PESO_CAMBIO = 0.8f

@Composable
private fun FilaTabla(modifier: Modifier = Modifier, celdas: @Composable RowScope.() -> Unit) {
  Row(
    modifier.fillMaxWidth().semantics(mergeDescendants = true) {}.padding(horizontal = 12.dp, vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically,
    content = celdas,
  )
}

@Composable
private fun RowScope.Celda(
  texto: String,
  peso: Float,
  encabezado: Boolean = false,
  alFinal: Boolean = false,
  negrita: Boolean = false,
  color: Color = if (encabezado) TextoSecundario else CasiNegro,
) {
  Text(
    texto,
    modifier = Modifier.weight(peso),
    style = if (encabezado) MaterialTheme.typography.labelMedium else MaterialTheme.typography.bodyMedium,
    fontWeight = if (encabezado || negrita) FontWeight.SemiBold else FontWeight.Normal,
    color = color,
    textAlign = if (alFinal) TextAlign.End else TextAlign.Start,
    maxLines = 1,
    overflow = TextOverflow.Ellipsis,
  )
}

private enum class Muestra { HISTORICA, PROYECCION, RECTA, NO_VALIDA }

/** Leyenda: la forma de la línea también distingue las series, no solo el color. */
@Composable
private fun Leyenda(vista: VistaGrafico) {
  val elementos = buildList {
    add(Muestra.HISTORICA to "Ventas históricas")
    add(Muestra.PROYECCION to "Proyección")
    add(Muestra.RECTA to "Recta de tendencia")
    if (vista.proyectados.any { !it.valida }) add(Muestra.NO_VALIDA to "Proyección negativa")
  }
  FlowRow(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
    elementos.forEach { (muestra, texto) ->
      Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Canvas(Modifier.size(width = 24.dp, height = 12.dp)) { dibujarMuestra(muestra) }
        Text(texto, style = MaterialTheme.typography.bodySmall, color = CasiNegro)
      }
    }
  }
}

private fun DrawScope.dibujarMuestra(muestra: Muestra) {
  val medio = size.height / 2
  val grosor = 2.dp.toPx()
  when (muestra) {
    Muestra.HISTORICA -> {
      drawLine(SerieHistorica, Offset(0f, medio), Offset(size.width, medio), grosor)
      drawCircle(SerieHistorica, 4.dp.toPx(), Offset(size.width / 2, medio))
    }
    Muestra.PROYECCION -> {
      drawLine(SerieProyeccion, Offset(0f, medio), Offset(size.width, medio), grosor, StrokeCap.Round, punteado())
      drawCircle(SerieProyeccion, 4.dp.toPx(), Offset(size.width / 2, medio))
    }
    Muestra.RECTA ->
      drawLine(TextoSecundario, Offset(0f, medio), Offset(size.width, medio), 1.5.dp.toPx(), pathEffect = discontinua())
    Muestra.NO_VALIDA -> {
      drawCircle(Superficie, 4.dp.toPx(), Offset(size.width / 2, medio))
      drawCircle(SerieNoValida, 4.dp.toPx(), Offset(size.width / 2, medio), style = Stroke(grosor))
    }
  }
}

private fun DrawScope.punteado() = PathEffect.dashPathEffect(floatArrayOf(2.dp.toPx(), 5.dp.toPx()))

private fun DrawScope.discontinua() = PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 5.dp.toPx()))

/**
 * El gráfico, dibujado con Canvas (sin librerías). Se adapta al tamaño que recibe.
 * Para TalkBack es un solo elemento con la descripción de `descripcionGrafico`.
 */
@Composable
fun GraficoTendencia(
  vista: VistaGrafico,
  modifier: Modifier = Modifier,
  seleccionado: Int? = null,
  onSeleccion: ((Int) -> Unit)? = null,
) {
  val medidor = rememberTextMeasurer()
  val estiloMarca = MaterialTheme.typography.labelSmall.copy(color = TextoSecundario)
  val estiloTitulo = MaterialTheme.typography.labelMedium.copy(color = CasiNegro, fontWeight = FontWeight.SemiBold)
  val escala = remember(vista) { vista.escala() }
  val descripcion = remember(vista) { descripcionGrafico(vista) }
  val tituloX = remember(vista) { tituloEjeX(vista.escenario.tipoPeriodo) }
  // Izquierda del área y ancho de un período, guardados al dibujar para saber qué se tocó.
  val geometria = remember { FloatArray(2) }
  val alSeleccionar by rememberUpdatedState(onSeleccion)
  val toque =
    if (onSeleccion == null) Modifier
    else
      Modifier.pointerInput(vista) {
        detectTapGestures { punto ->
          if (geometria[1] > 0f) {
            val x = floor((punto.x - geometria[0]) / geometria[1]).toInt() + 1
            alSeleccionar?.invoke(x.coerceIn(1, vista.xMaximo))
          }
        }
      }
  Canvas(modifier.then(toque).clearAndSetSemantics { contentDescription = descripcion }) {
    dibujarGrafico(vista, escala, medidor, estiloMarca, estiloTitulo, tituloX, seleccionado, geometria)
  }
}

private fun DrawScope.dibujarGrafico(
  vista: VistaGrafico,
  escala: EscalaY,
  medidor: TextMeasurer,
  estiloMarca: TextStyle,
  estiloTitulo: TextStyle,
  tituloX: String,
  seleccionado: Int? = null,
  geometria: FloatArray? = null,
) {
  val espacio = 6.dp.toPx()
  val textosY = escala.marcas.associateWith { formatearEntero(it) }
  val anchoMarcasY = textosY.values.maxOf { medidor.measure(it, estiloMarca).size.width }
  val altoMarca = medidor.measure("0", estiloMarca).size.height
  val tituloY = medidor.measure(vista.escenario.unidadMedida, estiloTitulo)
  val tituloEjeX = medidor.measure(tituloX, estiloTitulo)

  val izquierda = anchoMarcasY + espacio * 2
  val arriba = tituloY.size.height + espacio * 2
  val abajo = size.height - altoMarca - tituloEjeX.size.height - espacio * 3
  val lienzo = Lienzo(izquierda, arriba, size.width - izquierda - espacio, abajo - arriba, vista.xMaximo, escala)
  geometria?.let {
    it[0] = lienzo.izquierdaArea
    it[1] = lienzo.anchoPeriodo
  }
  val ultimoHistorico = vista.historicos.last()
  val inicioProyeccion = lienzo.x(ultimoHistorico.x + 0.5f)
  val derecha = lienzo.izquierdaArea + lienzo.ancho

  // Zona de la proyección, sombreada y separada por una línea discontinua.
  if (vista.proyectados.isNotEmpty()) {
    drawRect(
      SerieProyeccion.copy(alpha = 0.06f),
      topLeft = Offset(inicioProyeccion, lienzo.arribaArea),
      size = Size(derecha - inicioProyeccion, lienzo.alto),
    )
  }

  // Rejilla y marcas del eje Y (unidades).
  textosY.forEach { (valor, texto) ->
    val y = lienzo.y(valor.toFloat())
    drawLine(if (valor == 0L) EjeGrafico else Rejilla, Offset(lienzo.izquierdaArea, y), Offset(derecha, y), 1.dp.toPx())
    val medida = medidor.measure(texto, estiloMarca)
    drawText(medida, topLeft = Offset(izquierda - espacio - medida.size.width, y - medida.size.height / 2f))
  }
  drawText(tituloY, topLeft = Offset(0f, 0f))

  if (vista.proyectados.isNotEmpty()) {
    drawLine(
      EjeGrafico,
      Offset(inicioProyeccion, lienzo.arribaArea),
      Offset(inicioProyeccion, lienzo.abajoArea),
      1.dp.toPx(),
      pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 4.dp.toPx())),
    )
  }

  // Recta de tendencia Y = a + bX, del primer al último período.
  drawLine(
    TextoSecundario,
    Offset(lienzo.x(1), lienzo.y(vista.recta(1))),
    Offset(lienzo.x(vista.xMaximo), lienzo.y(vista.recta(vista.xMaximo))),
    1.5.dp.toPx(),
    pathEffect = discontinua(),
  )

  // Proyección: sale del último dato real, punteada.
  if (vista.proyectados.isNotEmpty()) {
    val camino = Path().apply {
      moveTo(lienzo.x(ultimoHistorico.x), lienzo.y(ultimoHistorico.unidades.toFloat()))
      vista.proyectados.forEach { lineTo(lienzo.x(it.x), lienzo.y(it.unidades.toFloat())) }
    }
    drawPath(camino, SerieProyeccion, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, pathEffect = punteado()))
  }

  // Ventas históricas: línea continua.
  val historica = Path().apply {
    vista.historicos.forEachIndexed { i, p ->
      val punto = Offset(lienzo.x(p.x), lienzo.y(p.unidades.toFloat()))
      if (i == 0) moveTo(punto.x, punto.y) else lineTo(punto.x, punto.y)
    }
  }
  drawPath(historica, SerieHistorica, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))

  // Período elegido: una guía vertical.
  if (seleccionado != null && seleccionado in 1..vista.xMaximo) {
    drawLine(
      CasiNegro.copy(alpha = 0.35f),
      Offset(lienzo.x(seleccionado), lienzo.arribaArea),
      Offset(lienzo.x(seleccionado), lienzo.abajoArea),
      1.5.dp.toPx(),
    )
  }

  // Puntos con un anillo del color del fondo para separarlos de las líneas.
  val radio = 4.5.dp.toPx()
  val anillo = 2.dp.toPx()
  vista.historicos.forEach { p -> punto(Offset(lienzo.x(p.x), lienzo.y(p.unidades.toFloat())), SerieHistorica, radio, anillo) }
  vista.proyectados.forEach { p ->
    val centro = Offset(lienzo.x(p.x), lienzo.y(p.unidades.toFloat()))
    if (p.valida) {
      punto(centro, SerieProyeccion, radio, anillo)
    } else {
      drawCircle(Superficie, radio, centro)
      drawCircle(SerieNoValida, radio, centro, style = Stroke(anillo))
    }
  }

  // El punto elegido, más grande.
  val elegido =
    vista.historicos.firstOrNull { it.x == seleccionado }?.let { it.unidades to SerieHistorica }
      ?: vista.proyectados.firstOrNull { it.x == seleccionado && it.valida }?.let { it.unidades to SerieProyeccion }
  if (seleccionado != null && elegido != null) {
    punto(Offset(lienzo.x(seleccionado), lienzo.y(elegido.first.toFloat())), elegido.second, radio * 1.6f, anillo * 1.5f)
  }

  // Etiquetas del eje X, saltando las que no caben (la del período elegido siempre va).
  val etiquetas = vista.historicos.map { it.x to it.etiqueta } + vista.proyectados.map { it.x to it.etiqueta }
  val medidas = etiquetas.map { (x, texto) -> x to medidor.measure(texto, estiloMarca) }
  val salto = saltoEtiquetas(lienzo.anchoPeriodo, medidas.maxOf { it.second.size.width }.toFloat(), espacio)
  val indiceElegido = medidas.indexOfFirst { it.first == seleccionado }
  medidas.forEachIndexed { indice, (x, medida) ->
    val cercaDelElegido = indiceElegido >= 0 && indice != indiceElegido && kotlin.math.abs(indice - indiceElegido) < salto
    if (indice == indiceElegido) {
      val negrita = medidor.measure(etiquetas[indice].second, estiloTitulo)
      drawText(negrita, topLeft = Offset(lienzo.x(x) - negrita.size.width / 2f, lienzo.abajoArea + espacio))
    } else if (indice % salto == 0 && !cercaDelElegido) {
      drawText(medida, topLeft = Offset(lienzo.x(x) - medida.size.width / 2f, lienzo.abajoArea + espacio))
    }
  }
  drawText(
    tituloEjeX,
    topLeft = Offset(lienzo.izquierdaArea + lienzo.ancho / 2 - tituloEjeX.size.width / 2f, size.height - tituloEjeX.size.height),
  )
}

private fun DrawScope.punto(centro: Offset, color: Color, radio: Float, anillo: Float) {
  drawCircle(Superficie, radio + anillo, centro)
  drawCircle(color, radio, centro)
}

@Preview(name = "Gráfico horizontal", widthDp = 800, heightDp = 380)
@Composable
private fun VistaGraficoHorizontal() {
  TemaProyecSales { GraficoTendencia(vistaGrafico(Ejemplo.proyeccionCaso1), Modifier.fillMaxSize(), seleccionado = 6) }
}
