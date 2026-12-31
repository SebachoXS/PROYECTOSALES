package ec.edu.espoch.proyecsales.ui.tema

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

/*
 * Supuesto: la app usa siempre el tema claro con los colores de la web. Los colores
 * dinámicos de Android (Material You) están desactivados (C.3), para que la app se
 * vea igual en todos los teléfonos.
 */
private val EsquemaProyecSales =
  lightColorScheme(
    primary = Primario,
    onPrimary = Superficie,
    primaryContainer = PrimarioSuave,
    onPrimaryContainer = Primario,
    secondary = CasiNegro,
    onSecondary = Superficie,
    // Fondo de lo elegido (por ejemplo, el período en el Detalle): azul suave, no el lila de Material.
    secondaryContainer = PrimarioSuave,
    onSecondaryContainer = Primario,
    background = Fondo,
    onBackground = CasiNegro,
    surface = Superficie,
    onSurface = CasiNegro,
    surfaceVariant = Fondo,
    onSurfaceVariant = TextoSecundario,
    surfaceContainer = Superficie,
    surfaceContainerLow = Superficie,
    surfaceContainerHigh = Fondo,
    outline = Borde,
    outlineVariant = Borde,
    error = ErrorRojo,
    onError = Superficie,
    errorContainer = ErrorRojoSuave,
    onErrorContainer = ErrorRojo,
  )

@Composable
fun TemaProyecSales(content: @Composable () -> Unit) {
  MaterialTheme(colorScheme = EsquemaProyecSales, typography = Tipografia, content = content)
}
