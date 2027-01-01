package ec.edu.espoch.proyecsales.ui.inicio

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.textoAvisoCache
import ec.edu.espoch.proyecsales.ui.escenario.Icono
import ec.edu.espoch.proyecsales.ui.escenario.IconoPestana
import ec.edu.espoch.proyecsales.ui.escenario.cantidadPeriodos
import ec.edu.espoch.proyecsales.ui.escenario.colorCategoria
import ec.edu.espoch.proyecsales.ui.tema.AzulClaro
import ec.edu.espoch.proyecsales.ui.tema.AzulProfundo
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.Borde
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.Fondo
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.PrimarioSuave
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlinx.coroutines.delay

const val SIN_EMPRESAS = "No tienes empresas asignadas. Pídelas al administrador."
const val SIN_ESCENARIOS = "Esta empresa todavía no tiene escenarios."

/**
 * Inicio: empresas del usuario y, al tocar una, sus escenarios (C.3).
 * Con una sola empresa, aparece abierta: el resumen queda a 1 toque (PA-19.3).
 */
@Composable
fun InicioScreen(
  nombreUsuario: String,
  estado: EstadoInicio,
  onEmpresa: (EmpresaDto) -> Unit,
  onEscenario: (EscenarioDto) -> Unit,
  onReintentar: () -> Unit,
  onReintentarEscenarios: () -> Unit,
  onActualizar: () -> Unit,
  onCerrarSesion: () -> Unit,
  modifier: Modifier = Modifier,
  rolUsuario: String? = null,
  ahora: LocalDateTime = remember { LocalDateTime.now() },
) {
  val empresas = (estado.empresas as? EstadoConsulta.Contenido)?.datos
  Scaffold(
    modifier = modifier,
    containerColor = Fondo,
    topBar = { Cabecera(nombreUsuario, rolUsuario, ahora, empresas?.size, onCerrarSesion) },
  ) { relleno ->
    ContenidoConsulta(
      estado = estado.empresas,
      mensajeVacio = SIN_EMPRESAS,
      onReintentar = onReintentar,
      actualizando = estado.actualizando,
      onActualizar = onActualizar,
      modifier = Modifier.padding(relleno),
    ) { lista ->
      LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 20.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
      ) {
        item {
          Column(Modifier.padding(horizontal = 4.dp)) {
            Text("Tus empresas", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(
              "Toca una empresa para ver sus escenarios.",
              style = MaterialTheme.typography.bodyMedium,
              color = TextoSecundario,
            )
          }
        }
        itemsIndexed(lista, key = { _, empresa -> empresa.id }) { indice, empresa ->
          val abierta = empresa.id == estado.empresaAbiertaId
          Aparecer(indice) {
            TarjetaEmpresa(
              empresa = empresa,
              color = colorCategoria(indice),
              abierta = abierta,
              escenarios = if (abierta) estado.escenarios else null,
              // Si las empresas ya muestran el aviso arriba, no se repite dentro de la tarjeta.
              avisoArriba = (estado.empresas as? EstadoConsulta.Contenido)?.avisoCache != null,
              onEmpresa = { onEmpresa(empresa) },
              onEscenario = onEscenario,
              onReintentarEscenarios = onReintentarEscenarios,
            )
          }
        }
      }
    }
  }
}

/** Saludo, fecha, rol y cuántas empresas tiene asignadas. */
@Composable
private fun Cabecera(
  nombre: String,
  rol: String?,
  ahora: LocalDateTime,
  totalEmpresas: Int?,
  onCerrarSesion: () -> Unit,
) {
  Column(
    Modifier.fillMaxWidth()
      .background(Brush.linearGradient(listOf(CasiNegro, AzulProfundo)))
      .statusBarsPadding()
      .padding(start = 20.dp, end = 12.dp, top = 12.dp, bottom = 20.dp)
  ) {
    Row(verticalAlignment = Alignment.CenterVertically) {
      Text("ProyecSales", style = MaterialTheme.typography.labelLarge, color = AzulClaro, modifier = Modifier.weight(1f))
      TextButton(onClick = onCerrarSesion) { Text("Cerrar sesión", color = Superficie) }
    }
    Spacer(Modifier.height(8.dp))
    Row(verticalAlignment = Alignment.CenterVertically) {
      Box(
        Modifier.size(52.dp).clip(CircleShape).background(Primario),
        contentAlignment = Alignment.Center,
      ) {
        Text(iniciales(nombre), color = Superficie, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
      }
      Spacer(Modifier.width(14.dp))
      Column(Modifier.weight(1f)) {
        Text("${saludo(ahora.hour)},", style = MaterialTheme.typography.bodyMedium, color = Superficie.copy(alpha = 0.75f))
        Text(
          nombre,
          style = MaterialTheme.typography.headlineSmall,
          fontWeight = FontWeight.Bold,
          color = Superficie,
          maxLines = 1,
          overflow = TextOverflow.Ellipsis,
        )
      }
    }
    Spacer(Modifier.height(16.dp))
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      // Si el usuario se llama como su rol, la etiqueta solo repetiría el nombre.
      nombreRol(rol)?.takeUnless { it.equals(nombre.trim(), ignoreCase = true) }?.let { Chip(it) }
      totalEmpresas?.let { Chip(textoEmpresas(it)) }
      Chip(fechaLarga(ahora))
    }
  }
}

@Composable
private fun Chip(texto: String) {
  Text(
    texto,
    style = MaterialTheme.typography.labelMedium,
    color = Superficie,
    modifier =
      Modifier.clip(RoundedCornerShape(50))
        .background(Superficie.copy(alpha = 0.12f))
        .border(BorderStroke(1.dp, Superficie.copy(alpha = 0.18f)), RoundedCornerShape(50))
        .padding(horizontal = 12.dp, vertical = 6.dp),
  )
}

/** Entrada escalonada de las tarjetas, solo la primera vez que aparecen. */
@Composable
private fun Aparecer(indice: Int, contenido: @Composable () -> Unit) {
  var mostrado by rememberSaveable { mutableStateOf(false) }
  val avance = remember { Animatable(if (mostrado) 1f else 0f) }
  LaunchedEffect(Unit) {
    if (!mostrado) {
      delay(70L * indice)
      avance.animateTo(1f, tween(320))
      mostrado = true
    }
  }
  Box(
    Modifier.graphicsLayer {
      alpha = avance.value
      translationY = (1f - avance.value) * 24.dp.toPx()
    }
  ) {
    contenido()
  }
}

@Composable
private fun TarjetaEmpresa(
  empresa: EmpresaDto,
  color: Color,
  abierta: Boolean,
  escenarios: EstadoConsulta<List<EscenarioDto>>?,
  avisoArriba: Boolean,
  onEmpresa: () -> Unit,
  onEscenario: (EscenarioDto) -> Unit,
  onReintentarEscenarios: () -> Unit,
) {
  val forma = RoundedCornerShape(20.dp)
  Column(
    Modifier.fillMaxWidth()
      .clip(forma)
      .background(Superficie)
      .border(if (abierta) BorderStroke(1.5.dp, Primario) else BorderStroke(1.dp, Borde), forma)
  ) {
    Row(
      modifier =
        Modifier.fillMaxWidth()
          .clickable(role = Role.Button, onClickLabel = if (abierta) "Ocultar escenarios" else "Ver escenarios") { onEmpresa() }
          .padding(16.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Box(
        Modifier.size(48.dp).clip(RoundedCornerShape(14.dp)).background(color),
        contentAlignment = Alignment.Center,
      ) {
        Text(iniciales(empresa.nombre), color = Superficie, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
      }
      Spacer(Modifier.width(14.dp))
      Column(Modifier.weight(1f)) {
        Text(empresa.nombre, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(6.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
          Etiqueta("Unidad: ${empresa.unidadMedida}")
          Etiqueta(empresa.moneda)
        }
      }
      Flecha(abierta)
    }
    AnimatedVisibility(
      visible = abierta && escenarios != null,
      enter = expandVertically() + fadeIn(),
      exit = shrinkVertically() + fadeOut(),
    ) {
      Column(
        Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        when (escenarios) {
          null -> Unit
          EstadoConsulta.Cargando -> repeat(2) { FilaCargando() }
          EstadoConsulta.Vacio -> Text(SIN_ESCENARIOS, color = TextoSecundario)
          is EstadoConsulta.Error ->
            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(escenarios.error.mensaje, color = ErrorRojo, modifier = Modifier.weight(1f))
              TextButton(onClick = onReintentarEscenarios) { Text("Reintentar") }
            }
          is EstadoConsulta.Contenido -> {
            Text(
              textoEscenarios(escenarios.datos.size),
              style = MaterialTheme.typography.labelLarge,
              color = TextoSecundario,
            )
            escenarios.avisoCache?.takeUnless { avisoArriba }?.let {
              Text(textoAvisoCache(it, escenarios.consultadoEn), color = Aviso, style = MaterialTheme.typography.bodySmall)
            }
            escenarios.datos.forEach { FilaEscenario(it, onEscenario) }
          }
        }
      }
    }
  }
}

@Composable
private fun Etiqueta(texto: String) {
  Text(
    texto,
    style = MaterialTheme.typography.labelMedium,
    color = TextoSecundario,
    modifier = Modifier.clip(RoundedCornerShape(50)).background(Fondo).padding(horizontal = 10.dp, vertical = 4.dp),
  )
}

/** Flecha que gira al abrir la empresa. */
@Composable
private fun Flecha(abierta: Boolean) {
  val giro by animateFloatAsState(if (abierta) 180f else 0f, label = "flecha")
  Box(
    Modifier.size(32.dp).clip(CircleShape).background(if (abierta) PrimarioSuave else Fondo),
    contentAlignment = Alignment.Center,
  ) {
    Canvas(Modifier.size(14.dp).rotate(giro).clearAndSetSemantics {}) {
      val camino = Path().apply {
        moveTo(size.width * 0.15f, size.height * 0.35f)
        lineTo(size.width * 0.5f, size.height * 0.7f)
        lineTo(size.width * 0.85f, size.height * 0.35f)
      }
      drawPath(camino, if (abierta) Primario else TextoSecundario, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
  }
}

@Composable
private fun FilaEscenario(escenario: EscenarioDto, onEscenario: (EscenarioDto) -> Unit) {
  Row(
    modifier =
      Modifier.fillMaxWidth()
        .clip(RoundedCornerShape(14.dp))
        .background(Fondo)
        .clickable(role = Role.Button, onClickLabel = "Ver resumen") { onEscenario(escenario) }
        .padding(12.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Box(
      Modifier.size(40.dp).clip(RoundedCornerShape(12.dp)).background(PrimarioSuave),
      contentAlignment = Alignment.Center,
    ) {
      Icono(IconoPestana.GRAFICOS, Primario, Modifier.size(22.dp))
    }
    Spacer(Modifier.width(12.dp))
    Column(Modifier.weight(1f)) {
      Text(escenario.nombre, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
      Text(
        "${nombreTipoPeriodo(escenario.tipoPeriodo)} · próximos ${cantidadPeriodos(escenario.tipoPeriodo, escenario.horizonte)}",
        style = MaterialTheme.typography.bodySmall,
        color = TextoSecundario,
      )
    }
    Text(
      "Ver",
      style = MaterialTheme.typography.labelLarge,
      color = Superficie,
      modifier = Modifier.clip(RoundedCornerShape(50)).background(Primario).padding(horizontal = 14.dp, vertical = 6.dp),
    )
  }
}

/** Fila gris que late mientras llegan los escenarios. */
@Composable
private fun FilaCargando() {
  val latido by rememberInfiniteTransition(label = "cargando")
    .animateFloat(0.35f, 0.8f, infiniteRepeatable(tween(700), RepeatMode.Reverse), label = "alfa")
  Row(
    Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Fondo).padding(12.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Box(Modifier.size(40.dp).clip(RoundedCornerShape(12.dp)).background(Borde.copy(alpha = latido)))
    Spacer(Modifier.width(12.dp))
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
      Box(Modifier.width(140.dp).height(12.dp).clip(RoundedCornerShape(6.dp)).background(Borde.copy(alpha = latido)))
      Box(Modifier.width(90.dp).height(10.dp).clip(RoundedCornerShape(5.dp)).background(Borde.copy(alpha = latido)))
    }
  }
}

/** "MENSUAL" → "Mensual" (valores de la API). */
fun nombreTipoPeriodo(tipo: String): String =
  when (tipo) {
    "SEMANAL" -> "Semanal"
    "MENSUAL" -> "Mensual"
    "TRIMESTRAL" -> "Trimestral"
    "ANUAL" -> "Anual"
    else -> tipo.lowercase().replaceFirstChar { it.uppercase() }
  }

/** Saludo según la hora del teléfono. */
fun saludo(hora: Int): String =
  when (hora) {
    in 5..11 -> "Buenos días"
    in 12..18 -> "Buenas tardes"
    else -> "Buenas noches"
  }

/** "Calzados Andinos" → "CA"; "Gerente" → "GE". */
fun iniciales(nombre: String): String {
  val palabras = nombre.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
  return when {
    palabras.isEmpty() -> "?"
    palabras.size == 1 -> palabras[0].take(2)
    else -> "${palabras[0].first()}${palabras[1].first()}"
  }.uppercase()
}

/** Rol de la API en palabras; null si no se conoce. */
fun nombreRol(rol: String?): String? =
  when (rol) {
    "ADMINISTRADOR" -> "Administrador"
    "GERENTE" -> "Gerente"
    "ANALISTA" -> "Analista"
    null, "" -> null
    else -> rol.lowercase().replaceFirstChar { it.uppercase() }
  }

fun textoEmpresas(n: Int): String = if (n == 1) "1 empresa" else "$n empresas"

fun textoEscenarios(n: Int): String = if (n == 1) "1 escenario" else "$n escenarios"

/** "vie, 1 ene" */
fun fechaLarga(fecha: LocalDateTime): String =
  fecha.format(DateTimeFormatter.ofPattern("EEE, d MMM", Locale.forLanguageTag("es-EC"))).replace(".", "")

@Composable
private fun VistaInicioCon(estado: EstadoInicio) {
  TemaProyecSales {
    InicioScreen(
      Ejemplo.usuario.nombre,
      estado,
      {}, {}, {}, {}, {}, {},
      rolUsuario = Ejemplo.usuario.rol,
      ahora = LocalDateTime.of(2027, 1, 1, 15, 30),
    )
  }
}

@Preview(name = "Inicio", showSystemUi = true)
@Composable
private fun VistaInicio() {
  VistaInicioCon(
    EstadoInicio(
      empresas = EstadoConsulta.Contenido(Ejemplo.empresas, 0),
      empresaAbiertaId = Ejemplo.empresas.first().id,
      escenarios = EstadoConsulta.Contenido(Ejemplo.escenarios, 0),
    )
  )
}

@Preview(name = "Inicio: cargando escenarios", showSystemUi = true)
@Composable
private fun VistaCargandoEscenarios() {
  VistaInicioCon(
    EstadoInicio(
      empresas = EstadoConsulta.Contenido(Ejemplo.empresas, 0),
      empresaAbiertaId = Ejemplo.empresas.first().id,
      escenarios = EstadoConsulta.Cargando,
    )
  )
}

@Preview(name = "Inicio: sin empresas", showSystemUi = true)
@Composable
private fun VistaSinEmpresas() {
  VistaInicioCon(EstadoInicio(empresas = EstadoConsulta.Vacio))
}

@Preview(name = "Inicio: sin conexión", showSystemUi = true)
@Composable
private fun VistaSinConexion() {
  VistaInicioCon(
    EstadoInicio(empresas = EstadoConsulta.Error(Resultado.Error(TipoError.SIN_CONEXION, Mensajes.SIN_CONEXION)))
  )
}
