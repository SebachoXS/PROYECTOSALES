package ec.edu.espoch.proyecsales.datos

/** Tipos de error que ve la app (C.3). */
enum class TipoError {
  SIN_CONEXION,
  SERVIDOR,
  CREDENCIALES,
  SESION_EXPIRADA,
  SIN_ACCESO,
  NO_ENCONTRADO,
  CALCULO_BLOQUEADO,
}

sealed interface Resultado<out T> {
  /** avisoCache != null: son datos guardados y ese fue el motivo por el que no se pudo actualizar. */
  data class Exito<T>(val datos: T, val consultadoEn: Long, val avisoCache: TipoError? = null) : Resultado<T>

  data class Error(val tipo: TipoError, val mensaje: String, val motivos: List<String> = emptyList()) :
    Resultado<Nothing>
}

/** Mensajes de la tabla de errores de C.3. */
object Mensajes {
  const val SIN_CONEXION = "Sin conexión. Revisa tu internet."
  const val SERVIDOR = "El servidor no está disponible. Intenta de nuevo en un momento."
  const val CREDENCIALES = "Correo o contraseña incorrectos"
  const val DATOS_INVALIDOS = "Revisa el correo y la contraseña"
  const val SESION_EXPIRADA = "Tu sesión expiró. Inicia sesión de nuevo."
  const val SIN_ACCESO = "No tienes acceso a esta empresa"
  const val NO_ENCONTRADO = "Este escenario ya no existe"
  const val CALCULO_BLOQUEADO = "El presupuesto no se puede calcular"
}
