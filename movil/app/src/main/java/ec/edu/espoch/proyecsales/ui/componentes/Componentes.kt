package ec.edu.espoch.proyecsales.ui.componentes

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.AvisoSuave
import ec.edu.espoch.proyecsales.ui.tema.Borde
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojoSuave
import ec.edu.espoch.proyecsales.ui.tema.Exito
import ec.edu.espoch.proyecsales.ui.tema.ExitoSuave
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

/** Barra superior casi negra, como el menú de la web. "Atrás" solo si se pasa onAtras. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BarraSuperior(
  titulo: String,
  subtitulo: String? = null,
  onAtras: (() -> Unit)? = null,
  acciones: @Composable () -> Unit = {},
) {
  TopAppBar(
    title = {
      Column {
        Text(titulo, maxLines = 1, overflow = TextOverflow.Ellipsis)
        if (subtitulo != null) {
          Text(
            subtitulo,
            style = MaterialTheme.typography.bodySmall,
            color = Superficie.copy(alpha = 0.7f),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
        }
      }
    },
    navigationIcon = {
      if (onAtras != null) {
        TextButton(onClick = onAtras) { Text("‹ Atrás", color = Superficie) }
      }
    },
    actions = { acciones() },
    colors =
      TopAppBarDefaults.topAppBarColors(
        containerColor = CasiNegro,
        titleContentColor = Superficie,
        actionIconContentColor = Superficie,
      ),
  )
}

/** Tarjeta blanca con borde suave, base de todas las secciones. */
@Composable
fun Tarjeta(modifier: Modifier = Modifier, contenido: @Composable () -> Unit) {
  Card(
    modifier = modifier.fillMaxWidth(),
    shape = RoundedCornerShape(16.dp),
    colors = CardDefaults.cardColors(containerColor = Superficie),
    border = androidx.compose.foundation.BorderStroke(1.dp, Borde),
  ) {
    Box(Modifier.padding(16.dp)) { contenido() }
  }
}

/** Indicador del resumen: etiqueta pequeña y valor grande. */
@Composable
fun Indicador(etiqueta: String, valor: String, modifier: Modifier = Modifier, detalle: String? = null) {
  Tarjeta(modifier.semantics(mergeDescendants = true) {}) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
      Text(etiqueta, style = MaterialTheme.typography.labelMedium, color = TextoSecundario)
      Text(valor, style = MaterialTheme.typography.titleLarge, color = CasiNegro)
      if (detalle != null) {
        Text(detalle, style = MaterialTheme.typography.bodySmall, color = TextoSecundario)
      }
    }
  }
}

enum class TipoEstado { BIEN, AVISO, ERROR, NEUTRO }

/**
 * Insignia de estado con punto de color y texto: el estado se lee en el texto,
 * no solo en el color (accesibilidad).
 */
@Composable
fun Insignia(texto: String, tipo: TipoEstado, modifier: Modifier = Modifier) {
  val (fondo, color) =
    when (tipo) {
      TipoEstado.BIEN -> ExitoSuave to Exito
      TipoEstado.AVISO -> AvisoSuave to Aviso
      TipoEstado.ERROR -> ErrorRojoSuave to ErrorRojo
      TipoEstado.NEUTRO -> Borde to TextoSecundario
    }
  Row(
    modifier =
      modifier
        .clip(RoundedCornerShape(50))
        .background(fondo)
        .padding(horizontal = 10.dp, vertical = 4.dp)
        .semantics { contentDescription = texto },
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.spacedBy(6.dp),
  ) {
    Box(Modifier.size(8.dp).clip(CircleShape).background(color))
    Text(texto, style = MaterialTheme.typography.labelMedium, color = color, fontWeight = FontWeight.SemiBold)
  }
}

/** Fila etiqueta–valor para tablas sencillas. */
@Composable
fun FilaDato(etiqueta: String, valor: String, modifier: Modifier = Modifier, enfasis: Boolean = false, colorValor: Color = CasiNegro) {
  Row(
    modifier = modifier.fillMaxWidth().padding(vertical = 4.dp),
    horizontalArrangement = Arrangement.SpaceBetween,
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Text(
      etiqueta,
      style = if (enfasis) MaterialTheme.typography.titleSmall else MaterialTheme.typography.bodyMedium,
      color = if (enfasis) CasiNegro else TextoSecundario,
      modifier = Modifier.weight(1f, fill = false).padding(end = 12.dp),
    )
    Text(
      valor,
      style = if (enfasis) MaterialTheme.typography.titleSmall else MaterialTheme.typography.bodyMedium,
      color = colorValor,
    )
  }
}
