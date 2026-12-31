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
  private val reloj: () -> Long = System::currentTimeMillis,
  private val io: CoroutineDispatcher = Dispatchers.IO,
) : Consultas {
  private val _sesionExpirada = MutableSharedFlow<Unit>(extraBufferCapacity = 1)

  /** Avisa cuando la API rechaza el token (401 de sesión): la app vuelve al inicio de sesión. */
  val sesionExpirada: SharedFlow<Unit> = _sesionExpirada.asSharedFlow()

  /** Sesión guardada al abrir la app. Con ella se entra directo a Inicio. */
  suspend fun sesionGuardada(): UsuarioDto? {
    val sesion = almacen.leer() ?: return null
    token.valor = sesion.token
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
        Resultado.Exito(respuesta.usuario, resultado.consultadoEn)
      }
    }
  }

  suspend fun cerrarSesion() {
    token.valor = null
    almacen.borrar()
  }

  override suspend fun empresas(): Resultado<List<EmpresaDto>> =
    consultar("empresas", ListaDto.serializer(EmpresaDto.serializer())) { api.empresas() }.datosDeLista()

  override suspend fun escenarios(empresaId: String): Resultado<List<EscenarioDto>> =
    consultar("escenarios:$empresaId", ListaDto.serializer(EscenarioDto.serializer())) {
        api.escenarios(empresaId)
      }
      .datosDeLista()

  override suspend fun resumen(escenarioId: String): Resultado<ResumenDto> =
    consultar("resumen:$escenarioId", ResumenDto.serializer()) { api.resumen(escenarioId) }

  override suspend fun presupuesto(escenarioId: String): Resultado<PresupuestoDto> =
    consultar("presupuesto:$escenarioId", PresupuestoDto.serializer()) { api.presupuesto(escenarioId) }

  override suspend fun proyeccion(escenarioId: String): Resultado<ProyeccionDto> =
    consultar("proyeccion:$escenarioId", ProyeccionDto.serializer()) { api.proyeccion(escenarioId) }

  /**
   * Las cinco consultas pasan por aquí (C.3). Si la API rechaza el token, se borra la sesión
   * y se avisa a la navegación.
   * TI-22.1 agrega aquí la caché, con `clave` como identificador de lo guardado.
   */
  private suspend fun <T> consultar(
    @Suppress("UNUSED_PARAMETER") clave: String,
    serializador: KSerializer<T>,
    llamada: suspend () -> Response<ResponseBody>,
  ): Resultado<T> {
    val resultado = ejecutar(serializador, llamada)
    if (resultado is Resultado.Error && resultado.tipo == TipoError.SESION_EXPIRADA) {
      cerrarSesion()
      _sesionExpirada.tryEmit(Unit)
    }
    return resultado
  }

  /** Hace la llamada y traduce todo lo que puede salir mal a un TipoError (tabla de C.3). */
  private suspend fun <T> ejecutar(
    serializador: KSerializer<T>,
    llamada: suspend () -> Response<ResponseBody>,
  ): Resultado<T> =
    withContext(io) {
      try {
        val respuesta = llamada()
        val cuerpo = (if (respuesta.isSuccessful) respuesta.body() else respuesta.errorBody())?.use { it.string() }
        if (!respuesta.isSuccessful) return@withContext traducirError(cuerpo)
        if (cuerpo == null) return@withContext Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
        Resultado.Exito(JsonApi.decodeFromString(serializador, cuerpo), reloj())
      } catch (error: CancellationException) {
        throw error
      } catch (error: IOException) {
        Resultado.Error(TipoError.SIN_CONEXION, Mensajes.SIN_CONEXION)
      } catch (error: SerializationException) {
        // Respuesta que no es el JSON esperado (por ejemplo, una página HTML de error).
        Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
      } catch (error: IllegalArgumentException) {
        Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)
      }
    }
}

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
