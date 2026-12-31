package ec.edu.espoch.proyecsales.datos

import ec.edu.espoch.proyecsales.datos.api.TokenActual
import ec.edu.espoch.proyecsales.datos.api.UsuarioDto
import ec.edu.espoch.proyecsales.datos.api.crearApi
import ec.edu.espoch.proyecsales.datos.cache.ConsultaGuardada
import ec.edu.espoch.proyecsales.datos.cache.ConsultaGuardadaDao
import ec.edu.espoch.proyecsales.datos.sesion.AlmacenSesion
import ec.edu.espoch.proyecsales.datos.sesion.SesionGuardada
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/** Repositorio contra un servidor falso (MockWebServer): inicio de sesión y traducción de errores (C.3). */
class RepositorioTest {
  private class AlmacenEnMemoria(var sesion: SesionGuardada? = null) : AlmacenSesion {
    override suspend fun leer() = sesion

    override suspend fun guardar(sesion: SesionGuardada) {
      this.sesion = sesion
    }

    override suspend fun borrar() {
      sesion = null
    }
  }

  /** Caché en memoria con las mismas reglas que el DAO de Room. */
  class CacheEnMemoria : ConsultaGuardadaDao {
    val filas = linkedMapOf<String, ConsultaGuardada>()

    override suspend fun obtener(clave: String) = filas[clave]

    override suspend fun guardar(consulta: ConsultaGuardada) {
      filas[consulta.clave] = consulta
    }

    override suspend fun borrar(clave: String) {
      filas.remove(clave)
    }

    override suspend fun borrarTodo() = filas.clear()

    override suspend fun borrarExcepto(prefijo: String) {
      filas.keys.removeAll { !it.startsWith(prefijo) }
    }
  }

  private val servidor = MockWebServer()
  private val cache = CacheEnMemoria()
  private val almacen = AlmacenEnMemoria()
  private val token = TokenActual()
  private lateinit var repositorio: Repositorio

  private val gerente = UsuarioDto("id-1", "Gerente", "gerente@proyecsales.test", "GERENTE")

  @Before
  fun iniciar() {
    servidor.start()
    repositorio = Repositorio(crearApi(servidor.url("/api/v1/").toString(), token), almacen, token, cache, reloj = { 1_000L })
  }

  @After
  fun terminar() {
    servidor.close()
  }

  private fun leer(archivo: String): String =
    requireNotNull(javaClass.classLoader?.getResource("api/$archivo")) { "Falta api/$archivo" }.readText()

  private fun responder(codigo: Int, cuerpo: String, tipo: String = "application/json") {
    servidor.enqueue(MockResponse.Builder().code(codigo).addHeader("Content-Type", tipo).body(cuerpo).build())
  }

  private fun error(codigo: String, mensaje: String = "x") = """{"error":{"codigo":"$codigo","mensaje":"$mensaje"}}"""

  @Test
  fun loginCorrectoGuardaElTokenYLoEnviaEnLasConsultas() = runTest {
    responder(200, leer("login.json"))
    responder(200, leer("empresas.json"))

    val resultado = repositorio.iniciarSesion("  gerente@proyecsales.test ", "clave-secreta")

    assertEquals(Resultado.Exito(gerente, 1_000L), resultado)
    assertEquals(SesionGuardada("token-de-prueba", gerente), almacen.sesion)
    val login = servidor.takeRequest()
    assertEquals("/api/v1/auth/login", login.url.encodedPath)
    assertNull("El login no lleva token", login.headers["Authorization"])
    assertTrue(login.body!!.utf8().contains("\"correo\":\"gerente@proyecsales.test\""))

    val empresas = repositorio.empresas()
    assertEquals(listOf("Calzados Andinos"), (empresas as Resultado.Exito).datos.map { it.nombre })
    assertEquals("Bearer token-de-prueba", servidor.takeRequest().headers["Authorization"])
  }

  @Test
  fun credencialesIncorrectas() = runTest {
    responder(401, error("CREDENCIALES", "Correo o contraseña incorrectos"))

    val resultado = repositorio.iniciarSesion("gerente@proyecsales.test", "mala")

    assertEquals(Resultado.Error(TipoError.CREDENCIALES, "Correo o contraseña incorrectos"), resultado)
    assertNull("No se guarda nada", almacen.sesion)
    assertNull(token.valor)
  }

  @Test
  fun datosInvalidosAlIniciarSesion() = runTest {
    responder(400, error("DATOS_INVALIDOS"))

    val resultado = repositorio.iniciarSesion("no-es-correo", "x")

    assertEquals(Resultado.Error(TipoError.CREDENCIALES, "Revisa el correo y la contraseña"), resultado)
  }

  @Test
  fun tokenVencidoBorraLaSesionYAvisa() = runTest {
    almacen.sesion = SesionGuardada("token-viejo", gerente)
    assertEquals(gerente, repositorio.sesionGuardada())
    responder(401, error("TOKEN_EXPIRADO", "Token expirado"))
    val aviso = async(start = CoroutineStart.UNDISPATCHED) { repositorio.sesionExpirada.first() }

    val resultado = repositorio.empresas()

    assertEquals(Resultado.Error(TipoError.SESION_EXPIRADA, "Tu sesión expiró. Inicia sesión de nuevo."), resultado)
    assertEquals("Bearer token-viejo", servidor.takeRequest().headers["Authorization"])
    assertNull("Se borra el token guardado", almacen.sesion)
    assertNull(token.valor)
    aviso.await()
  }

  @Test
  fun errorDelServidor() = runTest {
    responder(500, error("ERROR_INTERNO"))

    val resultado = repositorio.empresas()

    assertEquals(TipoError.SERVIDOR, (resultado as Resultado.Error).tipo)
    assertEquals("El servidor no está disponible. Intenta de nuevo en un momento.", resultado.mensaje)
  }

  @Test
  fun respuestaHtmlEnLugarDeJson() = runTest {
    responder(200, "<!DOCTYPE html><html><body>Service waking up</body></html>", "text/html")
    responder(502, "<html>Bad gateway</html>", "text/html")

    assertEquals(TipoError.SERVIDOR, (repositorio.empresas() as Resultado.Error).tipo)
    assertEquals(TipoError.SERVIDOR, (repositorio.iniciarSesion("a@b.c", "x") as Resultado.Error).tipo)
  }

  @Test
  fun sinConexion() = runTest {
    servidor.close()

    val resultado = repositorio.iniciarSesion("gerente@proyecsales.test", "clave")

    assertEquals(Resultado.Error(TipoError.SIN_CONEXION, "Sin conexión. Revisa tu internet."), resultado)
  }

  @Test
  fun accesoNoEncontradoYCalculoBloqueado() = runTest {
    responder(403, error("SIN_ACCESO"))
    responder(404, leer("error-404.json"))
    responder(
      422,
      """{"error":{"codigo":"CALCULO_BLOQUEADO","mensaje":"x","motivos":["Faltan precios","Participación 90 %"]}}""",
    )

    assertEquals(TipoError.SIN_ACCESO, (repositorio.escenarios("id-9") as Resultado.Error).tipo)
    assertEquals(Resultado.Error(TipoError.NO_ENCONTRADO, "Este escenario ya no existe"), repositorio.resumen("id-9"))
    assertEquals(
      Resultado.Error(
        TipoError.CALCULO_BLOQUEADO,
        "El presupuesto no se puede calcular",
        listOf("Faltan precios", "Participación 90 %"),
      ),
      repositorio.presupuesto("id-9"),
    )
  }

  @Test
  fun cerrarSesionBorraElToken() = runTest {
    almacen.sesion = SesionGuardada("token", gerente)
    repositorio.sesionGuardada()
    cache.filas["id-1|empresas"] = ConsultaGuardada("id-1|empresas", leer("empresas.json"), 1)

    repositorio.cerrarSesion()

    assertTrue("Cerrar sesión borra todas las copias", cache.filas.isEmpty())
    assertNull(almacen.sesion)
    assertNull(token.valor)
    assertNull(repositorio.sesionGuardada())
  }

  // ---------- Copias para usar sin conexión (HU-22) ----------

  private suspend fun conSesionDe(usuario: UsuarioDto) {
    almacen.sesion = SesionGuardada("token-${usuario.id}", usuario)
    repositorio.sesionGuardada()
  }

  @Test
  fun guardaLaRespuestaYLaUsaSinRed() = runTest {
    conSesionDe(gerente)
    responder(200, leer("empresas.json"))

    val enLinea = repositorio.empresas()
    assertEquals(null, (enLinea as Resultado.Exito).avisoCache)
    assertEquals(setOf("id-1|empresas"), cache.filas.keys)
    assertEquals(1_000L, cache.filas.getValue("id-1|empresas").consultadoEn)

    servidor.close()
    val sinRed = repositorio.empresas()

    assertEquals(Resultado.Exito(enLinea.datos, 1_000L, avisoCache = TipoError.SIN_CONEXION), sinRed)
  }

  @Test
  fun conErrorDelServidorOJsonDanadoUsaLaCopia() = runTest {
    conSesionDe(gerente)
    cache.filas["id-1|empresas"] = ConsultaGuardada("id-1|empresas", leer("empresas.json"), 500)
    responder(500, error("ERROR_INTERNO"))
    responder(200, "{ esto no es json")

    assertEquals(TipoError.SERVIDOR, (repositorio.empresas() as Resultado.Exito).avisoCache)
    val conJsonDanado = repositorio.empresas() as Resultado.Exito
    assertEquals(TipoError.SERVIDOR, conJsonDanado.avisoCache)
    assertEquals("La copia buena no se reemplaza", 500L, cache.filas.getValue("id-1|empresas").consultadoEn)
  }

  @Test
  fun copiaDanadaSeBorraYSeMuestraElError() = runTest {
    conSesionDe(gerente)
    cache.filas["id-1|empresas"] = ConsultaGuardada("id-1|empresas", "{ dañada", 1)
    servidor.close()

    val resultado = repositorio.empresas()

    assertEquals(Resultado.Error(TipoError.SIN_CONEXION, Mensajes.SIN_CONEXION), resultado)
    assertTrue(cache.filas.isEmpty())
  }

  @Test
  fun con403NoUsaLaCopiaYLaBorra() = runTest {
    conSesionDe(gerente)
    cache.filas["id-1|escenarios|id-2"] = ConsultaGuardada("id-1|escenarios|id-2", leer("escenarios.json"), 1)
    responder(403, error("SIN_ACCESO"))

    val resultado = repositorio.escenarios("id-2")

    assertEquals(TipoError.SIN_ACCESO, (resultado as Resultado.Error).tipo)
    assertTrue(cache.filas.isEmpty())
  }

  @Test
  fun con401NoUsaLaCopiaPeroLaConserva() = runTest {
    conSesionDe(gerente)
    cache.filas["id-1|empresas"] = ConsultaGuardada("id-1|empresas", leer("empresas.json"), 1)
    responder(401, error("TOKEN_EXPIRADO"))

    val resultado = repositorio.empresas()

    assertEquals(TipoError.SESION_EXPIRADA, (resultado as Resultado.Error).tipo)
    assertNull("Se borra solo el token", almacen.sesion)
    assertEquals(setOf("id-1|empresas"), cache.filas.keys)
  }

  @Test
  fun lasCopiasSeSeparanPorUsuario() = runTest {
    val analista = UsuarioDto("id-9", "Analista", "analista@proyecsales.test", "ANALISTA")
    conSesionDe(gerente)
    responder(200, leer("empresas.json"))
    repositorio.empresas()

    // Otro usuario en el mismo teléfono, sin red: no ve la copia del gerente.
    conSesionDe(analista)
    servidor.close()
    assertEquals(TipoError.SIN_CONEXION, (repositorio.empresas() as Resultado.Error).tipo)
  }

  @Test
  fun alIngresarOtroUsuarioSeBorranLasCopiasDelAnterior() = runTest {
    cache.filas["id-9|empresas"] = ConsultaGuardada("id-9|empresas", leer("empresas.json"), 1)
    cache.filas["id-1|empresas"] = ConsultaGuardada("id-1|empresas", leer("empresas.json"), 1)
    responder(200, leer("login.json"))

    repositorio.iniciarSesion("gerente@proyecsales.test", "clave")

    assertEquals(setOf("id-1|empresas"), cache.filas.keys)
  }
}
