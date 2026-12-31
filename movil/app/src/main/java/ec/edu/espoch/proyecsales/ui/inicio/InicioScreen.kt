package ec.edu.espoch.proyecsales.ui.inicio

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
import ec.edu.espoch.proyecsales.ui.componentes.ContenidoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.EstadoConsulta
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.componentes.textoAvisoCache
import ec.edu.espoch.proyecsales.ui.tema.Aviso
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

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
) {
  Scaffold(
    modifier = modifier,
    topBar = {
      BarraSuperior(
        titulo = "ProyecSales",
        subtitulo = "Hola, $nombreUsuario",
        acciones = { TextButton(onClick = onCerrarSesion) { Text("Cerrar sesión", color = Superficie) } },
      )
    },
  ) { relleno ->
    ContenidoConsulta(
      estado = estado.empresas,
      mensajeVacio = SIN_EMPRESAS,
      onReintentar = onReintentar,
      actualizando = estado.actualizando,
      onActualizar = onActualizar,
      modifier = Modifier.padding(relleno),
    ) { empresas ->
      LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
      ) {
        item { Text("Tus empresas", style = MaterialTheme.typography.titleMedium) }
        items(empresas, key = { it.id }) { empresa ->
          val abierta = empresa.id == estado.empresaAbiertaId
          TarjetaEmpresa(
            empresa = empresa,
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

@Composable
private fun TarjetaEmpresa(
  empresa: EmpresaDto,
  escenarios: EstadoConsulta<List<EscenarioDto>>?,
  avisoArriba: Boolean,
  onEmpresa: () -> Unit,
  onEscenario: (EscenarioDto) -> Unit,
  onReintentarEscenarios: () -> Unit,
) {
  Tarjeta {
    Column {
      Row(
        modifier =
          Modifier.fillMaxWidth()
            .clickable(role = Role.Button, onClickLabel = if (escenarios == null) "Ver escenarios" else "Ocultar escenarios") {
              onEmpresa()
            },
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column(Modifier.weight(1f)) {
          Text(empresa.nombre, style = MaterialTheme.typography.titleMedium)
          Text(
            "Unidad: ${empresa.unidadMedida} · Moneda: ${empresa.moneda}",
            style = MaterialTheme.typography.bodySmall,
            color = TextoSecundario,
          )
        }
        Text(if (escenarios != null) "▴" else "▾", color = TextoSecundario)
      }
      if (escenarios != null) {
        HorizontalDivider(Modifier.padding(vertical = 10.dp))
        when (escenarios) {
          EstadoConsulta.Cargando -> Text("Cargando escenarios…", color = TextoSecundario)
          EstadoConsulta.Vacio -> Text(SIN_ESCENARIOS, color = TextoSecundario)
          is EstadoConsulta.Error ->
            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(escenarios.error.mensaje, color = ErrorRojo, modifier = Modifier.weight(1f))
              TextButton(onClick = onReintentarEscenarios) { Text("Reintentar") }
            }
          is EstadoConsulta.Contenido -> {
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
private fun FilaEscenario(escenario: EscenarioDto, onEscenario: (EscenarioDto) -> Unit) {
  Row(
    modifier =
      Modifier.fillMaxWidth()
        .clickable(role = Role.Button, onClickLabel = "Ver resumen") { onEscenario(escenario) }
        .padding(vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Column(Modifier.weight(1f)) {
      Text(escenario.nombre, style = MaterialTheme.typography.bodyLarge)
      Text(
        "${nombreTipoPeriodo(escenario.tipoPeriodo)} · horizonte ${escenario.horizonte}",
        style = MaterialTheme.typography.bodySmall,
        color = TextoSecundario,
      )
    }
    Text("Ver ›", color = Primario, style = MaterialTheme.typography.labelLarge)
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

@Composable
private fun VistaInicioCon(estado: EstadoInicio) {
  TemaProyecSales {
    InicioScreen(Ejemplo.usuario.nombre, estado, {}, {}, {}, {}, {}, {})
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
