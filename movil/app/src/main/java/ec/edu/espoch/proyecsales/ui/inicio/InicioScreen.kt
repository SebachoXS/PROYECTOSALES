package ec.edu.espoch.proyecsales.ui.inicio

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.ejemplo.Ejemplo
import ec.edu.espoch.proyecsales.ui.componentes.BarraSuperior
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

/**
 * Inicio: empresas del usuario y, al tocar una, sus escenarios (C.3).
 * Con una sola empresa, aparece abierta: el resumen queda a 1 toque (PA-19.3).
 */
@Composable
fun InicioScreen(
  nombreUsuario: String,
  empresas: List<EmpresaDto>,
  empresaAbiertaId: String?,
  escenarios: List<EscenarioDto>,
  onEmpresa: (EmpresaDto) -> Unit,
  onEscenario: (EscenarioDto) -> Unit,
  onCerrarSesion: () -> Unit,
  modifier: Modifier = Modifier,
  cargandoEscenarios: Boolean = false,
  errorEscenarios: String? = null,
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
    LazyColumn(
      modifier = Modifier.fillMaxSize().padding(relleno),
      contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      item {
        Text("Tus empresas", style = MaterialTheme.typography.titleMedium)
      }
      if (empresas.isEmpty()) {
        item {
          Tarjeta { Text("No tienes empresas asignadas. Pídelas al administrador.") }
        }
      }
      items(empresas, key = { it.id }) { empresa ->
        val abierta = empresa.id == empresaAbiertaId
        Tarjeta {
          Column {
            Row(
              modifier =
                Modifier.fillMaxWidth()
                  .clickable(role = Role.Button, onClickLabel = "Ver escenarios") { onEmpresa(empresa) },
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
              Text(if (abierta) "▴" else "▾", color = TextoSecundario)
            }
            if (abierta) {
              HorizontalDivider(Modifier.padding(vertical = 10.dp))
              when {
                cargandoEscenarios -> Text("Cargando escenarios…", color = TextoSecundario)
                errorEscenarios != null -> Text(errorEscenarios, color = ErrorRojo)
                escenarios.isEmpty() -> Text("Esta empresa todavía no tiene escenarios.", color = TextoSecundario)
              }
              escenarios.forEach { escenario ->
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
            }
          }
        }
      }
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

@Preview(name = "Inicio", showSystemUi = true)
@Composable
private fun VistaInicio() {
  TemaProyecSales {
    val empresa = Ejemplo.empresas.first()
    InicioScreen(
      nombreUsuario = Ejemplo.usuario.nombre,
      empresas = Ejemplo.empresas,
      empresaAbiertaId = empresa.id,
      escenarios = Ejemplo.escenarios,
      onEmpresa = {},
      onEscenario = {},
      onCerrarSesion = {},
    )
  }
}
