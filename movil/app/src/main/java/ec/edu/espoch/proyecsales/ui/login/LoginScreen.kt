package ec.edu.espoch.proyecsales.ui.login

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import ec.edu.espoch.proyecsales.ui.componentes.Tarjeta
import ec.edu.espoch.proyecsales.ui.tema.CasiNegro
import ec.edu.espoch.proyecsales.ui.tema.ErrorRojo
import ec.edu.espoch.proyecsales.ui.tema.Primario
import ec.edu.espoch.proyecsales.ui.tema.Superficie
import ec.edu.espoch.proyecsales.ui.tema.TemaProyecSales
import ec.edu.espoch.proyecsales.ui.tema.TextoSecundario

/** Estado de la pantalla de inicio de sesión. La contraseña vive solo en memoria (B.2). */
data class EstadoLogin(
  val correo: String = "",
  val contrasena: String = "",
  val cargando: Boolean = false,
  /** Tras 5 s esperando: el servidor gratuito puede estar despertando (TI-18.2). */
  val conectandoLento: Boolean = false,
  val error: String? = null,
)

@Composable
fun LoginScreen(
  estado: EstadoLogin,
  onCorreo: (String) -> Unit,
  onContrasena: (String) -> Unit,
  onIngresar: () -> Unit,
  modifier: Modifier = Modifier,
) {
  var mostrarContrasena by remember { mutableStateOf(false) }
  Column(
    modifier =
      modifier
        .fillMaxSize()
        .background(Brush.verticalGradient(listOf(CasiNegro, Primario)))
        .systemBarsPadding()
        .imePadding()
        .verticalScroll(rememberScrollState())
        .padding(24.dp),
    verticalArrangement = Arrangement.Center,
  ) {
    Text("ProyecSales", style = MaterialTheme.typography.headlineMedium, color = Superficie)
    Text(
      "Presupuesto de ventas en tu celular",
      style = MaterialTheme.typography.bodyLarge,
      color = Superficie.copy(alpha = 0.8f),
    )
    Spacer(Modifier.height(28.dp))
    Tarjeta {
      Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Iniciar sesión", style = MaterialTheme.typography.titleLarge)
        OutlinedTextField(
          value = estado.correo,
          onValueChange = onCorreo,
          label = { Text("Correo") },
          singleLine = true,
          enabled = !estado.cargando,
          keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = estado.contrasena,
          onValueChange = onContrasena,
          label = { Text("Contraseña") },
          singleLine = true,
          enabled = !estado.cargando,
          visualTransformation =
            if (mostrarContrasena) VisualTransformation.None else PasswordVisualTransformation(),
          trailingIcon = {
            TextButton(onClick = { mostrarContrasena = !mostrarContrasena }) {
              Text(if (mostrarContrasena) "Ocultar" else "Mostrar")
            }
          },
          keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
          keyboardActions = KeyboardActions(onDone = { onIngresar() }),
          modifier = Modifier.fillMaxWidth(),
        )
        if (estado.error != null) {
          Text(
            estado.error,
            color = ErrorRojo,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
          )
        }
        Button(
          onClick = onIngresar,
          enabled = !estado.cargando && estado.correo.isNotBlank() && estado.contrasena.isNotEmpty(),
          modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
          if (estado.cargando) {
            CircularProgressIndicator(Modifier.size(20.dp), color = Superficie, strokeWidth = 2.dp)
          } else {
            Text("Ingresar")
          }
        }
        if (estado.conectandoLento) {
          Text(
            "Conectando con el servidor. La primera vez puede tardar un minuto.",
            style = MaterialTheme.typography.bodySmall,
            color = TextoSecundario,
            modifier = Modifier.align(Alignment.CenterHorizontally),
          )
        }
      }
    }
  }
}

@Preview(name = "Inicio de sesión", showSystemUi = true)
@Composable
private fun VistaLogin() {
  TemaProyecSales {
    LoginScreen(EstadoLogin(correo = "gerente@proyecsales.test"), {}, {}, {})
  }
}

@Preview(name = "Inicio de sesión: error", showSystemUi = true)
@Composable
private fun VistaLoginError() {
  TemaProyecSales {
    LoginScreen(
      EstadoLogin(correo = "gerente@proyecsales.test", contrasena = "clave", error = "Correo o contraseña incorrectos"),
      {}, {}, {},
    )
  }
}
