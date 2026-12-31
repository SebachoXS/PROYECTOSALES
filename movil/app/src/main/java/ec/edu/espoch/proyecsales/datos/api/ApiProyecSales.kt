package ec.edu.espoch.proyecsales.datos.api

import java.util.concurrent.TimeUnit
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.ResponseBody
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

/**
 * Los seis endpoints de /api/v1 que usa la app.
 * Devuelven el cuerpo sin convertir: el repositorio lo lee con JsonApi y así traduce
 * igual los errores, las respuestas que no son JSON (una página HTML) y las correctas.
 */
interface ApiProyecSales {
  @POST("auth/login") suspend fun login(@Body solicitud: LoginSolicitudDto): Response<ResponseBody>

  @GET("empresas") suspend fun empresas(): Response<ResponseBody>

  @GET("empresas/{id}/escenarios") suspend fun escenarios(@Path("id") empresaId: String): Response<ResponseBody>

  @GET("escenarios/{id}/resumen") suspend fun resumen(@Path("id") escenarioId: String): Response<ResponseBody>

  @GET("escenarios/{id}/presupuesto")
  suspend fun presupuesto(@Path("id") escenarioId: String): Response<ResponseBody>

  @GET("escenarios/{id}/proyeccion") suspend fun proyeccion(@Path("id") escenarioId: String): Response<ResponseBody>
}

/** Token de la sesión en memoria, para el interceptor. Lo actualiza solo el repositorio. */
class TokenActual {
  @Volatile var valor: String? = null
}

/** Ruta del inicio de sesión: es la única petición que no lleva el token. */
private const val RUTA_LOGIN = "auth/login"

/** Agrega `Authorization: Bearer <token>` a todas las peticiones, excepto al login. */
class InterceptorToken(private val token: TokenActual) : Interceptor {
  override fun intercept(chain: Interceptor.Chain): okhttp3.Response {
    val peticion = chain.request()
    val valor = token.valor
    if (valor == null || peticion.url.encodedPath.endsWith(RUTA_LOGIN)) {
      return chain.proceed(peticion)
    }
    return chain.proceed(peticion.newBuilder().header("Authorization", "Bearer $valor").build())
  }
}

/**
 * Crea el cliente de la API.
 * Lectura de 90 s: el servidor gratuito tarda cerca de un minuto en despertar (TI-18.2).
 * No se agrega un registro de peticiones: el token y la contraseña nunca van a Logcat (B.2).
 */
fun crearApi(urlBase: String, token: TokenActual): ApiProyecSales {
  val cliente =
    OkHttpClient.Builder()
      .connectTimeout(30, TimeUnit.SECONDS)
      .readTimeout(90, TimeUnit.SECONDS)
      .writeTimeout(30, TimeUnit.SECONDS)
      .addInterceptor(InterceptorToken(token))
      .build()
  return Retrofit.Builder()
    .baseUrl(urlBase)
    .client(cliente)
    .addConverterFactory(JsonApi.asConverterFactory("application/json".toMediaType()))
    .build()
    .create(ApiProyecSales::class.java)
}
