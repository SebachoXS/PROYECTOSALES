package ec.edu.espoch.proyecsales.datos.sesion

import android.content.Context
import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStoreFile
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.UsuarioDto
import java.io.IOException
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.first

/** Lo que se guarda de la sesión: el token y los datos del usuario. Nunca la contraseña (B.2). */
data class SesionGuardada(val token: String, val usuario: UsuarioDto)

/** Almacén de la sesión. Las pruebas usan uno en memoria. */
interface AlmacenSesion {
  suspend fun leer(): SesionGuardada?

  suspend fun guardar(sesion: SesionGuardada)

  suspend fun borrar()
}

/**
 * Sesión en DataStore, dentro del almacenamiento privado de la app.
 * Debe existir una sola instancia por proceso: la crea Contenedor.
 * El manifiesto desactiva las copias de seguridad, así que el token no sale del teléfono (B.2).
 */
class SesionStore(context: Context) : AlmacenSesion {
  private val datos =
    PreferenceDataStoreFactory.create { context.applicationContext.preferencesDataStoreFile("sesion") }

  override suspend fun leer(): SesionGuardada? {
    val preferencias =
      datos.data
        .catch { error -> if (error is IOException) emit(emptyPreferences()) else throw error }
        .first()
    val token = preferencias[TOKEN] ?: return null
    val usuario =
      preferencias[USUARIO]?.let { runCatching { JsonApi.decodeFromString(UsuarioDto.serializer(), it) }.getOrNull() }
        ?: return null
    return SesionGuardada(token, usuario)
  }

  override suspend fun guardar(sesion: SesionGuardada) {
    datos.edit {
      it[TOKEN] = sesion.token
      it[USUARIO] = JsonApi.encodeToString(UsuarioDto.serializer(), sesion.usuario)
    }
  }

  override suspend fun borrar() {
    datos.edit { it.clear() }
  }

  private companion object {
    val TOKEN = stringPreferencesKey("token")
    val USUARIO = stringPreferencesKey("usuario")
  }
}
