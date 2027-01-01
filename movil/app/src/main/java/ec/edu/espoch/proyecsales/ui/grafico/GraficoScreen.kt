package ec.edu.espoch.proyecsales.ui.grafico

import android.content.res.Configuration
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.FilaDato
import ec.edu.espoch.proyecsales.ui.componentes.Insignia
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.resumen.confiabilidad
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.EjeGrafico
import ec.edu.espoch.proyecsales.ui.tema.Rejilla
import ec.edu.espoch.proyecsales.ui.tema.SerieHistorica
import ec.edu.espoch.proyecsales.ui.tema.SerieNoValida
import ec.edu.espoch.proyecsales.ui.tema.SerieProyeccion
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.SIN_VALOR
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearR2
import ec.edu.espoch.proyecsales.util.formatearUnidades

/** Mensaje cuando la API no envía los históricos (servidor anterior a TI-10.3). */
const val SIN_HISTORICOS =
  "El servidor no envió las ventas históricas, así que no se puede dibujar el gráfico. " +
    "La proyección está en el detalle."

/**
 * Gráfico de tendencia (HU-21): ventas históricas, recta de mínimos cuadrados y proyección,
 * con la ecuación y el R². `nombre` es el del escenario elegido, para el subtítulo mientras carga.
 */
@Composable
fun GraficoScreen(
  nombre: String,
  estado: EstadoConsulta<VistaGrafico>,
  actualizando: Boolean,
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
        titulo = "Gráfico de tendencia",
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
      ContenidoGrafico(vista)
    }
  }
}

@Composable
private fun ContenidoGrafico(vista: VistaGrafico) {
  val configuracion = LocalConfiguration.current
  val horizontal = configuracion.orientation == Configuration.ORIENTATION_LANDSCAPE
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    vista.advertencias.forEach { Text(it, style = MaterialTheme.typography.bodyMedium, color = Aviso) }
    if (!vista.tieneHistoricos) {
      Tarjeta { Text(SIN_HISTORICOS, style = MaterialTheme.typography.bodyLarge, color = TextoSecundario) }
      TarjetaEcuacion(vista)
      return@Column
    }
    if (horizontal) {
      // En horizontal el gráfico ocupa el alto visible (sin la barra superior ni los márgenes)
      // y la ecuación va al lado.
      val alto = (configuracion.screenHeightDp - 200).coerceAtLeast(180).dp
      Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Tarjeta(Modifier.weight(1.7f)) { GraficoTendencia(vista, Modifier.fillMaxWidth().height(alto)) }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
          TarjetaEcuacion(vista)
          Tarjeta { Leyenda(vista) }
        }
      }
    } else {
      Tarjeta {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
          BoxWithConstraints {
            val alto = (maxWidth * 0.85f).coerceIn(240.dp, 420.dp)
            GraficoTendencia(vista, Modifier.fillMaxWidth().height(alto))
          }
          Leyenda(vista)
        }
      }
      TarjetaEcuacion(vista)
    }
    TarjetaValores(vista)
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
  Tarjeta {
    Column {
      Text("Valores del gráfico", style = MaterialTheme.typography.titleSmall)
      vista.historicos.forEach { FilaDato("${it.etiqueta} · real", formatearUnidades(it.unidades, unidad)) }
      vista.proyectados.forEach {
        FilaDato(
          "${it.etiqueta} · proyección",
          if (it.valida) formatearUnidades(it.unidades, unidad) else SIN_VALOR,
        )
      }
    }
  }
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
fun GraficoTendencia(vista: VistaGrafico, modifier: Modifier = Modifier) {
  val medidor = rememberTextMeasurer()
  val estiloMarca = MaterialTheme.typography.labelSmall.copy(color = TextoSecundario)
  val estiloTitulo = MaterialTheme.typography.labelMedium.copy(color = CasiNegro, fontWeight = FontWeight.SemiBold)
  val escala = remember(vista) { vista.escala() }
  val descripcion = remember(vista) { descripcionGrafico(vista) }
  val tituloX = remember(vista) { tituloEjeX(vista.escenario.tipoPeriodo) }
  Canvas(modifier.clearAndSetSemantics { contentDescription = descripcion }) {
    dibujarGrafico(vista, escala, medidor, estiloMarca, estiloTitulo, tituloX)
  }
}

private fun DrawScope.dibujarGrafico(
  vista: VistaGrafico,
  escala: EscalaY,
  medidor: TextMeasurer,
  estiloMarca: TextStyle,
  estiloTitulo: TextStyle,
  tituloX: String,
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

  // Etiquetas del eje X, saltando las que no caben.
  val etiquetas = vista.historicos.map { it.x to it.etiqueta } + vista.proyectados.map { it.x to it.etiqueta }
  val medidas = etiquetas.map { (x, texto) -> x to medidor.measure(texto, estiloMarca) }
  val salto = saltoEtiquetas(lienzo.anchoPeriodo, medidas.maxOf { it.second.size.width }.toFloat(), espacio)
  medidas.forEachIndexed { indice, (x, medida) ->
    if (indice % salto == 0) {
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

@Preview(name = "Gráfico (caso 1)", showSystemUi = true)
@Composable
private fun VistaGraficoCaso1() {
  TemaProyecSales {
    GraficoScreen(
      nombre = "Caso 1 - Sprint Review",
      estado = EstadoConsulta.Contenido(vistaGrafico(Ejemplo.proyeccionCaso1), 0),
      actualizando = false,
      onReintentar = {},
      onActualizar = {},
      onAtras = {},
    )
  }
}

@Preview(name = "Gráfico horizontal", widthDp = 800, heightDp = 380)
@Composable
private fun VistaGraficoHorizontal() {
  TemaProyecSales { GraficoTendencia(vistaGrafico(Ejemplo.proyeccionCaso1), Modifier.fillMaxSize()) }
}

@Preview(name = "Gráfico sin históricos", showSystemUi = true)
@Composable
private fun VistaGraficoSinHistoricos() {
  TemaProyecSales {
    GraficoScreen(
      nombre = "Caso 1 - Sprint Review",
      estado = EstadoConsulta.Contenido(vistaGrafico(Ejemplo.proyeccionCaso1.copy(historicos = null)), 0),
      actualizando = false,
      onReintentar = {},
      onActualizar = {},
      onAtras = {},
    )
  }
}
