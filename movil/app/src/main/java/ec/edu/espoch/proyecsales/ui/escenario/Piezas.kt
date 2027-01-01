package ec.edu.espoch.proyecsales.ui.escenario

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.CategoriaOtras
import ec.edu.espoch.proyecsales.ui.tema.Categorias
import ec.edu.espoch.proyecsales.ui.tema.Exito
import ec.edu.espoch.proyecsales.ui.tema.ExitoClaro
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

/** Color de la línea de producto `indice` (orden fijo, sin repetir). */
fun colorCategoria(indice: Int): Color = Categorias.getOrElse(indice) { CategoriaOtras }

/** Tarjeta oscura con degradado sutil (casi negro → azul profundo) para la cifra principal. */
@Composable
fun TarjetaDestacada(modifier: Modifier = Modifier, contenido: @Composable () -> Unit) {
  Box(
    modifier
      .fillMaxWidth()
      .clip(RoundedCornerShape(20.dp))
      .background(CasiNegro)
      .border(1.dp, Superficie.copy(alpha = 0.06f), RoundedCornerShape(20.dp))
      .padding(20.dp)
  ) {
    contenido()
  }
}

/** Pregunta de la sección ("¿Cuánto se venderá cada mes?") y una ayuda corta debajo. */
@Composable
fun TituloSeccion(pregunta: String, ayuda: String? = null) {
  Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
    Text(pregunta, style = MaterialTheme.typography.titleMedium, color = CasiNegro)
    if (ayuda != null) Text(ayuda, style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
  }
}

/** "↑ 70 más que en junio": verde si sube; gris si baja o es igual. */
@Composable
fun TextoComparacion(diferencia: Diferencia, sobreOscuro: Boolean = false) {
  val color =
    when {
      diferencia.cantidad > 0 -> if (sobreOscuro) ExitoClaro else Exito
      sobreOscuro -> Color.White.copy(alpha = 0.7f)
      else -> TextoSecundario
    }
  Text(textoDiferencia(diferencia), style = MaterialTheme.typography.labelMedium, color = color, fontWeight = FontWeight.SemiBold)
}

/** Pastilla pequeña de texto, por ejemplo "Por vender" o "Más dinero". */
@Composable
fun Pastilla(texto: String, fondo: Color, color: Color, modifier: Modifier = Modifier) {
  Text(
    texto,
    modifier = modifier.clip(RoundedCornerShape(50)).background(fondo).padding(horizontal = 8.dp, vertical = 2.dp),
    style = MaterialTheme.typography.labelSmall,
    color = color,
    fontWeight = FontWeight.SemiBold,
  )
}

/** Punto de color con su texto: leyendas de los gráficos por línea. */
@Composable
fun ElementoLeyenda(color: Color, texto: String) {
  Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
    Box(Modifier.size(10.dp).clip(CircleShape).background(color))
    Text(texto, style = MaterialTheme.typography.bodySmall, color = CasiNegro)
  }
}

/** Íconos de la barra inferior, dibujados a mano (la app no usa librerías de íconos). */
enum class IconoPestana { RESUMEN, GRAFICOS, POR_MES, CONFIABILIDAD }

@Composable
fun Icono(icono: IconoPestana, color: Color, modifier: Modifier = Modifier) {
  Canvas(modifier.size(24.dp)) { dibujarIcono(icono, color) }
}

private fun DrawScope.dibujarIcono(icono: IconoPestana, color: Color) {
  val trazo = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
  val w = size.width
  val h = size.height
  when (icono) {
    IconoPestana.RESUMEN -> {
      drawRoundRect(color, Offset(w * 0.18f, h * 0.12f), Size(w * 0.64f, h * 0.76f), CornerRadius(3.dp.toPx()), style = trazo)
      listOf(0.36f, 0.52f, 0.68f).forEachIndexed { i, y ->
        drawLine(color, Offset(w * 0.32f, h * y), Offset(w * (if (i == 2) 0.54f else 0.68f), h * y), 2.dp.toPx(), StrokeCap.Round)
      }
    }
    IconoPestana.GRAFICOS -> {
      val camino = Path().apply {
        moveTo(w * 0.14f, h * 0.74f)
        lineTo(w * 0.38f, h * 0.48f)
        lineTo(w * 0.58f, h * 0.62f)
        lineTo(w * 0.86f, h * 0.26f)
      }
      drawPath(camino, color, style = trazo)
      drawLine(color, Offset(w * 0.12f, h * 0.88f), Offset(w * 0.88f, h * 0.88f), 2.dp.toPx(), StrokeCap.Round)
    }
    IconoPestana.POR_MES ->
      listOf(0.22f to 0.55f, 0.44f to 0.30f, 0.66f to 0.42f).forEach { (x, arriba) ->
        drawRoundRect(color, Offset(w * x, h * arriba), Size(w * 0.14f, h * (0.86f - arriba)), CornerRadius(2.dp.toPx()))
      }
    IconoPestana.CONFIABILIDAD -> {
      val escudo = Path().apply {
        moveTo(w * 0.5f, h * 0.1f)
        lineTo(w * 0.84f, h * 0.24f)
        quadraticTo(w * 0.84f, h * 0.72f, w * 0.5f, h * 0.9f)
        quadraticTo(w * 0.16f, h * 0.72f, w * 0.16f, h * 0.24f)
        close()
      }
      drawPath(escudo, color, style = trazo)
      val visto = Path().apply {
        moveTo(w * 0.36f, h * 0.5f)
        lineTo(w * 0.47f, h * 0.61f)
        lineTo(w * 0.65f, h * 0.4f)
      }
      drawPath(visto, color, style = trazo)
    }
  }
}

/** Círculo con visto (o signo de aviso) para la lista de razones de la confiabilidad. */
@Composable
fun Marca(bien: Boolean, color: Color, modifier: Modifier = Modifier) {
  Canvas(modifier.size(22.dp)) {
    drawCircle(color)
    val trazo = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
    if (bien) {
      val visto = Path().apply {
        moveTo(size.width * 0.3f, size.height * 0.52f)
        lineTo(size.width * 0.44f, size.height * 0.66f)
        lineTo(size.width * 0.7f, size.height * 0.38f)
      }
      drawPath(visto, Color.White, style = trazo)
    } else {
      drawLine(Color.White, Offset(size.width / 2, size.height * 0.28f), Offset(size.width / 2, size.height * 0.56f), 2.dp.toPx(), StrokeCap.Round)
      drawCircle(Color.White, 1.4.dp.toPx(), Offset(size.width / 2, size.height * 0.72f))
    }
  }
}
