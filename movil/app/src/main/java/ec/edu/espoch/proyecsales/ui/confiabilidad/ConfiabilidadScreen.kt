package ec.edu.espoch.proyecsales.ui.confiabilidad

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.escenario.ElementoLeyenda
import ec.edu.espoch.proyecsales.ui.escenario.Marca
import ec.edu.espoch.proyecsales.ui.escenario.Pastilla
import ec.edu.espoch.proyecsales.ui.escenario.TarjetaDestacada
import ec.edu.espoch.proyecsales.ui.escenario.TituloSeccion
import ec.edu.espoch.proyecsales.ui.escenario.abreviar
import ec.edu.espoch.proyecsales.ui.escenario.cantidadPeriodos
import ec.edu.espoch.proyecsales.ui.escenario.comparacionTendencia
import ec.edu.espoch.proyecsales.ui.escenario.textoComparacion
import ec.edu.espoch.proyecsales.ui.escenario.textosConfiabilidad
import ec.edu.espoch.proyecsales.ui.grafico.VistaGrafico
import ec.edu.espoch.proyecsales.ui.grafico.escalaY
import ec.edu.espoch.proyecsales.ui.grafico.recta
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.AvisoClaro
import ec.edu.espoch.proyecsales.ui.tema.AvisoSuave
import ec.edu.espoch.proyecsales.ui.tema.BarraHistorica
import ec.edu.espoch.proyecsales.ui.tema.Borde
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.ErrorClaro
import ec.edu.espoch.proyecsales.ui.tema.Exito
import ec.edu.espoch.proyecsales.ui.tema.ExitoClaro
import ec.edu.espoch.proyecsales.ui.tema.ExitoSuave
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import ec.edu.espoch.proyecsales.util.decimalDeApi
import ec.edu.espoch.proyecsales.util.formatearEntero
import ec.edu.espoch.proyecsales.util.formatearR2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

/** Límites de C.1: baja < 0,70 ≤ media < 0,90 ≤ alta. */
private const val LIMITE_MEDIA = 0.70f
private const val LIMITE_ALTA = 0.90f

/**
 * Pestaña Confiabilidad (UI-03): qué tan segura es la proyección según el R² de la API,
 * y cuánto se aleja cada período vendido de la tendencia.
 */
@Composable
fun PestanaConfiabilidad(vista: VistaGrafico) {
  val textos = textosConfiabilidad(vista.confiabilidad)
  val r2 = decimalDeApi(vista.r2)
  Column(
    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    TarjetaDestacada {
      Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("¿Qué tan segura es la proyección?", style = MaterialTheme.typography.titleMedium, color = Superficie)
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
          Medidor(r2?.toFloat(), "Medidor de confiabilidad: R² ${formatearR2(r2)}, ${textos.nivel.lowercase()}.")
          Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(textos.nivel, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = colorNivel(vista.confiabilidad))
            Text(textos.ayuda, style = MaterialTheme.typography.bodySmall, color = Superficie.copy(alpha = 0.8f))
            Text("R² ${formatearR2(r2)}", style = MaterialTheme.typography.labelLarge, color = Superficie)
          }
        }
      }
    }
    vista.advertencias.forEach { Text(it, style = MaterialTheme.typography.bodyMedium, color = Aviso) }
    if (vista.tieneHistoricos) TarjetaTendencia(vista, textos.pregunta)
    Tarjeta {
      Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Razon(
          bien = vista.confiabilidad == "ALTA" || vista.confiabilidad == "MEDIA",
          titulo = textos.razon,
          detalle = textos.detalleRazon,
        )
        if (vista.tieneHistoricos) {
          Razon(
            bien = true,
            titulo = "Se calculó con ${cantidadPeriodos(vista.escenario.tipoPeriodo, vista.historicos.size)} de ventas",
            detalle = "Con más datos históricos, la tendencia será más firme.",
          )
        }
      }
    }
  }
}

private fun colorNivel(confiabilidad: String?): Color =
  when (confiabilidad) {
    "ALTA" -> ExitoClaro
    "MEDIA" -> AvisoClaro
    "BAJA" -> ErrorClaro
    else -> Superficie
  }

@Composable
private fun Razon(bien: Boolean, titulo: String, detalle: String) {
  Row(Modifier.semantics(mergeDescendants = true) {}, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
    Marca(bien, if (bien) Exito else Aviso)
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
      Text(titulo, style = MaterialTheme.typography.titleSmall, color = CasiNegro)
      Text(detalle, style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
    }
  }
}

/** Semicírculo con las zonas baja, media y alta y una aguja en el R² (sin aguja si es null). */
@Composable
private fun Medidor(r2: Float?, descripcion: String) {
  val medidor = rememberTextMeasurer()
  val estilo = MaterialTheme.typography.labelSmall.copy(color = Superficie.copy(alpha = 0.85f))
  Canvas(Modifier.size(width = 150.dp, height = 112.dp).clearAndSetSemantics { contentDescription = descripcion }) {
    val grosor = 14.dp.toPx()
    val radio = (size.width - grosor) / 2 - 4.dp.toPx()
    val centro = Offset(size.width / 2, size.height - 20.dp.toPx())
    val esquina = Offset(centro.x - radio, centro.y - radio)
    val zonas = listOf(0f to LIMITE_MEDIA to ErrorClaro, LIMITE_MEDIA to LIMITE_ALTA to AvisoClaro, LIMITE_ALTA to 1f to ExitoClaro)
    zonas.forEach { (rango, color) ->
      val (desde, hasta) = rango
      drawArc(
        color = if (r2 == null) Superficie.copy(alpha = 0.3f) else color,
        startAngle = 180f + desde * 180f + 1f,
        sweepAngle = (hasta - desde) * 180f - 2f,
        useCenter = false,
        topLeft = esquina,
        size = Size(radio * 2, radio * 2),
        style = Stroke(grosor, cap = StrokeCap.Butt),
      )
    }
    // Etiquetas bajo los extremos del arco: la aguja nunca las tapa.
    listOf("Baja" to centro.x - radio, "Alta" to centro.x + radio).forEach { (texto, x) ->
      val medida = medidor.measure(texto, estilo)
      drawText(medida, topLeft = Offset(x - medida.size.width / 2, centro.y + 6.dp.toPx()))
    }
    if (r2 != null) {
      val angulo = Math.toRadians(180.0 + r2.coerceIn(0f, 1f) * 180.0)
      val punta = Offset(centro.x + (radio * 0.92f * cos(angulo)).toFloat(), centro.y + (radio * 0.92f * sin(angulo)).toFloat())
      drawLine(Superficie, centro, punta, 3.dp.toPx(), StrokeCap.Round)
      drawCircle(Superficie, 6.dp.toPx(), centro)
    }
  }
}

/** Ventas de cada período frente a la tendencia; al tocar una barra se ve la diferencia. */
@Composable
private fun TarjetaTendencia(vista: VistaGrafico, pregunta: String) {
  val historicos = vista.historicos
  var indice by rememberSaveable(vista) { mutableIntStateOf(historicos.lastIndex) }
  val elegido = historicos[indice.coerceIn(0, historicos.lastIndex)]
  val comparacion = comparacionTendencia(vista.coeficienteA, vista.coeficienteB, elegido.x, elegido.unidades)
  val unidad = vista.escenario.unidadMedida
  Tarjeta {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
      TituloSeccion(pregunta, "Toca un período para compararlo con la tendencia.")
      Row(Modifier.semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
          Text("${elegido.etiqueta}: ${formatearEntero(elegido.unidades)} $unidad", style = MaterialTheme.typography.titleSmall, color = CasiNegro)
          comparacion?.let {
            Text("La tendencia marcaba ${formatearEntero(it.tendencia)}.", style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
          }
        }
        comparacion?.let {
          val (fondo, color) =
            when {
              it.diferencia > 0 -> ExitoSuave to Exito
              it.diferencia < 0 -> AvisoSuave to Aviso
              else -> Borde to TextoSecundario
            }
          Pastilla(textoComparacion(it), fondo, color)
        }
      }
      BarrasTendencia(vista, indice) { indice = it }
      FlowRow(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        ElementoLeyenda(BarraHistorica, "Lo que se vendió")
        ElementoLeyenda(Primario, "La tendencia")
      }
    }
  }
}

@Composable
private fun BarrasTendencia(vista: VistaGrafico, elegido: Int, onElegir: (Int) -> Unit) {
  val medidor = rememberTextMeasurer()
  val estiloEtiqueta = MaterialTheme.typography.labelSmall.copy(color = TextoSecundario)
  val estiloElegido = MaterialTheme.typography.labelSmall.copy(color = Superficie, fontWeight = FontWeight.Bold)
  val historicos = vista.historicos
  val escala = remember(vista) { escalaY(historicos.map { it.unidades.toFloat() } + historicos.map { vista.recta(it.x) }) }
  val descripcion =
    remember(vista) {
      "Ventas frente a la tendencia. " +
        historicos.joinToString(". ") { h ->
          val c = comparacionTendencia(vista.coeficienteA, vista.coeficienteB, h.x, h.unidades)
          "${h.etiqueta}: ${formatearEntero(h.unidades)}" + (c?.let { ", tendencia ${formatearEntero(it.tendencia)}" } ?: "")
        }
    }
  Canvas(
    Modifier.fillMaxWidth()
      .height(200.dp)
      .pointerInput(historicos) {
        detectTapGestures { punto ->
          val i = floor(punto.x / (size.width.toFloat() / historicos.size)).toInt()
          if (i in historicos.indices) onElegir(i)
        }
      }
      .clearAndSetSemantics { contentDescription = descripcion }
  ) {
    val ancho = size.width / historicos.size
    val altoEtiqueta = medidor.measure("0", estiloEtiqueta).size.height
    val abajo = size.height - altoEtiqueta - 12.dp.toPx()
    val arriba = 8.dp.toPx()
    val rango = (escala.maximo - escala.minimo).toFloat()
    fun y(valor: Float) = abajo - (valor - escala.minimo) / rango * (abajo - arriba)
    val anchoBarra = (ancho * 0.6f).coerceAtMost(40.dp.toPx())
    historicos.forEachIndexed { i, h ->
      val centro = ancho * i + ancho / 2
      val tope = y(h.unidades.toFloat())
      drawRoundRect(
        if (i == elegido) CasiNegro else BarraHistorica,
        Offset(centro - anchoBarra / 2, tope),
        Size(anchoBarra, abajo - tope),
        CornerRadius(4.dp.toPx()),
      )
      val texto = abreviar(h.etiqueta)
      if (i == elegido) {
        val medida = medidor.measure(texto, estiloElegido)
        val relleno = 6.dp.toPx()
        drawRoundRect(
          CasiNegro,
          Offset(centro - medida.size.width / 2 - relleno, abajo + 4.dp.toPx()),
          Size(medida.size.width + relleno * 2, medida.size.height + 4.dp.toPx()),
          CornerRadius(50f),
        )
        drawText(medida, topLeft = Offset(centro - medida.size.width / 2, abajo + 6.dp.toPx()))
      } else {
        val medida = medidor.measure(texto, estiloEtiqueta)
        drawText(medida, topLeft = Offset(centro - medida.size.width / 2, abajo + 6.dp.toPx()))
      }
    }
    // La tendencia, del primer al último período vendido.
    val primero = historicos.first()
    val ultimo = historicos.last()
    drawLine(
      Primario,
      Offset(ancho / 2, y(vista.recta(primero.x))),
      Offset(ancho * (historicos.size - 1) + ancho / 2, y(vista.recta(ultimo.x))),
      4.dp.toPx(),
      StrokeCap.Round,
    )
    drawLine(CasiNegro.copy(alpha = 0.2f), Offset(0f, abajo), Offset(size.width, abajo), 1.dp.toPx())
  }
}
