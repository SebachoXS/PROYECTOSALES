package ec.edu.espoch.proyecsales.datos

import ec.edu.espoch.proyecsales.datos.api.ApiProyecSales
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.ErrorApiDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.ListaDto
import ec.edu.espoch.proyecsales.datos.api.LoginRespuestaDto
import ec.edu.espoch.proyecsales.datos.api.LoginSolicitudDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.datos.api.TokenActual
import ec.edu.espoch.proyecsales.datos.api.UsuarioDto
import ec.edu.espoch.proyecsales.datos.cache.ConsultaGuardada
import ec.edu.espoch.proyecsales.datos.cache.ConsultaGuardadaDao
import ec.edu.espoch.proyecsales.datos.sesion.AlmacenSesion
import ec.edu.espoch.proyecsales.datos.sesion.SesionGuardada
import java.io.IOException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.withContext
import kotlinx.serialization.KSerializer
import kotlinx.serialization.SerializationException
import okhttp3.ResponseBody
import retrofit2.Response

/** Las cinco consultas de C.3. Los ViewModel dependen de esto; sus pruebas usan un repositorio falso. */
interface Consultas {
  suspend fun empresas(): Resultado<List<EmpresaDto>>

  suspend fun escenarios(empresaId: String): Resultado<List<EscenarioDto>>

  suspend fun resumen(escenarioId: String): Resultado<ResumenDto>

  suspend fun presupuesto(escenarioId: String): Resultado<PresupuestoDto>

  suspend fun proyeccion(escenarioId: String): Resultado<ProyeccionDto>
}

/**
 * Única puerta de la app hacia la API y la sesión guardada (C.3).
 * Las pantallas no llaman a Retrofit: pasan por aquí.
 */
class Repositorio(
  private val api: ApiProyecSales,
  private val almacen: AlmacenSesion,
  private val token: TokenActual,
  private val cache: ConsultaGuardadaDao,
  private val reloj: () -> Long = System::currentTimeMillis,
  private val io: CoroutineDispatcher = Dispatchers.IO,
) : Consultas {
  private val _sesionExpirada = MutableSharedFlow<Unit>(extraBufferCapacity = 1)

  /** Avisa cuando la API rechaza el token (401 de sesión): la app vuelve al inicio de sesión. */
  val sesionExpirada: SharedFlow<Unit> = _sesionExpirada.asSharedFlow()

  /** Usuario de la sesión: separa las copias guardadas de cada usuario. */
  @Volatile private var usuarioId: String? = null

  /** Sesión guardada al abrir la app. Con ella se entra directo a Inicio. */
  suspend fun sesionGuardada(): UsuarioDto? {
    val sesion = almacen.leer() ?: return null
    token.valor = sesion.token
    usuarioId = sesion.usuario.id
    return sesion.usuario
  }

  suspend fun iniciarSesion(correo: String, contrasena: String): Resultado<UsuarioDto> {
    val resultado =
      ejecutar(LoginRespuestaDto.serializer()) { api.login(LoginSolicitudDto(correo.trim(), contrasena)) }
    return when (resultado) {
      is Resultado.Error -> resultado
      is Resultado.Exito -> {
        val respuesta = resultado.datos
        almacen.guardar(SesionGuardada(respuesta.token, respuesta.usuario))
        token.valor = respuesta.token
        usuarioId = respuesta.usuario.id
        // Si antes había entrado otro usuario en este teléfono, sus copias se borran.
        cache.borrarExcepto(prefijo(respuesta.usuario.id))
        Resultado.Exito(respuesta.usuario, resultado.consultadoEn)
      }
    }
  }

  /** Cerrar sesión borra el token y todas las copias guardadas (HU-22). */
  suspend fun cerrarSesion() {
    olvidarToken()
    cache.borrarTodo()
  }

  /** Sesión vencida: se borra solo el token; las copias se conservan para el mismo usuario. */
  private suspend fun olvidarToken() {
    token.valor = null
    usuarioId = null
    almacen.borrar()
  }

  override suspend fun empresas(): Resultado<List<EmpresaDto>> =
    consultar("empresas", ListaDto.serializer(EmpresaDto.serializer())) { api.empresas() }.datosDeLista()

  override suspend fun escenarios(empresaId: String): Resultado<List<EscenarioDto>> =
    consultar("escenarios|$empresaId", ListaDto.serializer(EscenarioDto.serializer())) {
        api.escenarios(empresaId)
      }
      .datosDeLista()

  override suspend fun resumen(escenarioId: String): Resultado<ResumenDto> =
    consultar("resumen|$escenarioId", ResumenDto.serializer()) { api.resumen(escenarioId) }

  override suspend fun presupuesto(escenarioId: String): Resultado<PresupuestoDto> =
    consultar("presupuesto|$escenarioId", PresupuestoDto.serializer()) { api.presupuesto(escenarioId) }

  override suspend fun proyeccion(escenarioId: String): Resultado<ProyeccionDto> =
    consultar("proyeccion|$escenarioId", ProyeccionDto.serializer()) { api.proyeccion(escenarioId) }

  /**
   * Las cinco consultas pasan por aquí (C.3 y HU-22).
   * - Respuesta correcta: se guarda una copia y se devuelve.
   * - SIN_CONEXION o SERVIDOR con copia guardada: se devuelve la copia con `avisoCache`.
   * - SIN_ACCESO o NO_ENCONTRADO: la copia se borra; los demás errores nunca muestran la copia.
   * - Token rechazado: se borra el token y se avisa a la navegación.
   */
  private suspend fun <T> consultar(
    consulta: String,
    serializador: KSerializer<T>,
    llamada: suspend () -> Response<ResponseBody>,
  ): Resultado<T> {
    val clave = prefijo(usuarioId ?: "sin-usuario") + consulta
    val error =
      when (val texto = pedir(llamada)) {
        is Resultado.Exito -> {
          val datos = decodificar(serializador, texto.datos)
          if (datos != null) {
            cache.guardar(ConsultaGuardada(clave, texto.datos, texto.consultadoEn))
            return Resultado.Exito(datos, texto.consultadoEn)
          }
          // Respuesta 200 que no es el JSON esperado.
          Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
        }
        is Resultado.Error -> texto
      }
    when (error.tipo) {
      TipoError.SIN_CONEXION,
      TipoError.SERVIDOR -> copiaGuardada(clave, serializador, error.tipo)?.let { return it }
      TipoError.SIN_ACCESO,
      TipoError.NO_ENCONTRADO -> cache.borrar(clave)
      TipoError.SESION_EXPIRADA -> {
        olvidarToken()
        _sesionExpirada.tryEmit(Unit)
      }
      TipoError.CREDENCIALES,
      TipoError.CALCULO_BLOQUEADO -> Unit
    }
    return error
  }

  /** La copia guardada, o null si no hay o está dañada (en ese caso se borra). */
  private suspend fun <T> copiaGuardada(clave: String, serializador: KSerializer<T>, motivo: TipoError): Resultado.Exito<T>? {
    val copia = cache.obtener(clave) ?: return null
    val datos = decodificar(serializador, copia.json)
    if (datos == null) {
      cache.borrar(clave)
      return null
    }
    return Resultado.Exito(datos, copia.consultadoEn, avisoCache = motivo)
  }

  private fun <T> decodificar(serializador: KSerializer<T>, json: String): T? =
    try {
      JsonApi.decodeFromString(serializador, json)
    } catch (error: SerializationException) {
      null
    } catch (error: IllegalArgumentException) {
      null
    }

  /** Hace la llamada y decodifica la respuesta (se usa en el inicio de sesión). */
  private suspend fun <T> ejecutar(
    serializador: KSerializer<T>,
    llamada: suspend () -> Response<ResponseBody>,
  ): Resultado<T> =
    when (val texto = pedir(llamada)) {
      is Resultado.Error -> texto
      is Resultado.Exito ->
        decodificar(serializador, texto.datos)?.let { Resultado.Exito(it, texto.consultadoEn) }
          // Respuesta que no es el JSON esperado (por ejemplo, una página HTML).
          ?: Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
    }

  /** Hace la llamada y devuelve el cuerpo como texto, o el error traducido (tabla de C.3). */
  private suspend fun pedir(llamada: suspend () -> Response<ResponseBody>): Resultado<String> =
    withContext(io) {
      try {
        val respuesta = llamada()
        val cuerpo = (if (respuesta.isSuccessful) respuesta.body() else respuesta.errorBody())?.use { it.string() }
        when {
          !respuesta.isSuccessful -> traducirError(cuerpo)
          cuerpo == null -> Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
          else -> Resultado.Exito(cuerpo, reloj())
        }
      } catch (error: CancellationException) {
        throw error
      } catch (error: IOException) {
        Resultado.Error(TipoError.SIN_CONEXION, Mensajes.SIN_CONEXION)
      }
    }
}

/** Inicio de la clave de las copias de un usuario: "<id>|". */
private fun prefijo(usuarioId: String) = "$usuarioId|"

/** Traduce un cuerpo de error de la API ({ "error": { "codigo", ... } }) a la tabla de C.3. */
internal fun traducirError(cuerpo: String?): Resultado.Error {
  val detalle =
    cuerpo?.let { runCatching { JsonApi.decodeFromString(ErrorApiDto.serializer(), it).error }.getOrNull() }
  return when (detalle?.codigo) {
    "CREDENCIALES" -> Resultado.Error(TipoError.CREDENCIALES, Mensajes.CREDENCIALES)
    "DATOS_INVALIDOS" -> Resultado.Error(TipoError.CREDENCIALES, Mensajes.DATOS_INVALIDOS)
    "TOKEN_EXPIRADO",
    "NO_AUTENTICADO" -> Resultado.Error(TipoError.SESION_EXPIRADA, Mensajes.SESION_EXPIRADA)
    "SIN_ACCESO" -> Resultado.Error(TipoError.SIN_ACCESO, Mensajes.SIN_ACCESO)
    "NO_ENCONTRADO" -> Resultado.Error(TipoError.NO_ENCONTRADO, Mensajes.NO_ENCONTRADO)
    "CALCULO_BLOQUEADO" ->
      Resultado.Error(TipoError.CALCULO_BLOQUEADO, Mensajes.CALCULO_BLOQUEADO, detalle.motivos)
    // 5xx, códigos desconocidos o un cuerpo que no es JSON.
    else -> Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
  }
}

private fun <T> Resultado<ListaDto<T>>.datosDeLista(): Resultado<List<T>> =
  when (this) {
    is Resultado.Error -> this
    is Resultado.Exito -> Resultado.Exito(datos.datos, consultadoEn, avisoCache)
  }
