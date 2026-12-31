package ec.edu.espoch.proyecsales.datos.api

import ec.edu.espoch.proyecsales.util.decimalDeApi
import java.math.BigDecimal
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Lee respuestas reales de la API (src/test/resources/api, guardadas el 31/12/2026 desde
 * el seed, con ids legibles) con y sin los campos nuevos del Sprint 3 (C.2).
 */
class DtoTest {
  private fun leer(archivo: String): String =
    requireNotNull(javaClass.classLoader?.getResource("api/$archivo")) { "Falta api/$archivo" }.readText()

  @Test
  fun login() {
    val r = JsonApi.decodeFromString<LoginRespuestaDto>(leer("login.json"))
    assertEquals("Bearer", r.tipo)
    assertEquals(28800L, r.expiraEn)
    assertEquals("GERENTE", r.usuario.rol)
    assertEquals("gerente@proyecsales.test", r.usuario.correo)
  }

  @Test
  fun listasDeEmpresasYEscenarios() {
    val empresas = JsonApi.decodeFromString<ListaDto<EmpresaDto>>(leer("empresas.json")).datos
    assertEquals(listOf("Calzados Andinos"), empresas.map { it.nombre })
    assertEquals("pares", empresas.first().unidadMedida)

    val escenarios = JsonApi.decodeFromString<ListaDto<EscenarioDto>>(leer("escenarios.json")).datos
    assertTrue(escenarios.any { it.nombre == "Caso 1 - Sprint Review" && it.horizonte == 3 })
  }

  @Test
  fun proyeccionDelCaso1SinCamposNuevos() {
    val p = JsonApi.decodeFromString<ProyeccionDto>(leer("caso1-proyeccion.json"))
    assertEquals("Y = 760 + 80X", p.ecuacion)
    assertEquals("760.00", p.coeficientes.a)
    assertEquals(listOf(1240L, 1320L, 1400L), p.periodos.map { it.unidades })
    assertEquals(3960L, p.totalUnidades)
    assertNull(p.r2)
    assertNull(p.confiabilidad)
    assertNull(p.historicos)
    assertNull(p.periodos.first().etiqueta)
  }

  @Test
  fun proyeccionDelCaso1ConCamposDelSprint3YUnCampoDesconocido() {
    val p = JsonApi.decodeFromString<ProyeccionDto>(leer("caso1-proyeccion-sprint3.json"))
    assertEquals(BigDecimal("0.9907"), decimalDeApi(p.r2))
    assertEquals("ALTA", p.confiabilidad)
    assertEquals(listOf("Junio", "Julio", "Agosto"), p.periodos.map { it.etiqueta })
    assertEquals(listOf(850L, 920L, 980L, 1080L, 1170L), p.historicos?.map { it.unidades })
    assertEquals("CALCULADOS", p.tipoCoeficientes)
  }

  @Test
  fun presupuestoDelCaso1() {
    val p = JsonApi.decodeFromString<PresupuestoDto>(leer("caso1-presupuesto.json"))
    assertEquals(BigDecimal("152262.00"), decimalDeApi(p.totalVentas))
    assertEquals(listOf("Damas", "Caballeros", "Niños"), p.lineas.map { it.nombre })
    val damas = p.lineas.first()
    assertEquals(558L, damas.periodos.first().unidades)
    assertEquals(BigDecimal("21204.00"), decimalDeApi(damas.periodos.first().ventas))
    assertEquals(listOf(1782L, 1386L, 792L), p.lineas.map { it.totalUnidades })
    // Junio (x = 6): 1 240 unidades y 47 678,00 (C.5).
    val junio = p.totalesPorPeriodo.first { it.x == 6 }
    assertEquals(1240L, junio.unidades)
    assertEquals(BigDecimal("47678.00"), decimalDeApi(junio.ventas))
    assertTrue(p.controles.all { it.cuadra })
  }

  @Test
  fun presupuestoDelCaso3ConSubcategorias() {
    val p = JsonApi.decodeFromString<PresupuestoDto>(leer("caso3-presupuesto.json"))
    assertEquals(BigDecimal("154026.00"), decimalDeApi(p.totalVentas))
    val damas = p.lineas.first { it.nombre == "Damas" }
    assertEquals(listOf("Botas", "Casual", "Sandalias"), damas.subcategorias.map { it.nombre })
    assertEquals(listOf(167L, 279L, 112L), damas.subcategorias.map { it.periodos.first().unidades })
    assertEquals(BigDecimal("21750.00"), decimalDeApi(damas.periodos.first().ventas))
    assertFalse(p.lineas.first { it.nombre == "Niños" }.subcategorias.isNotEmpty())
  }

  @Test
  fun resumenDelCaso1() {
    val r = JsonApi.decodeFromString<ResumenDto>(leer("caso1-resumen.json"))
    assertEquals(BigDecimal("152262.00"), decimalDeApi(r.totalVentas))
    assertEquals(3960L, r.totalUnidades)
    assertEquals(BigDecimal("38.45"), decimalDeApi(r.precioPromedio))
    assertEquals(BigDecimal("12.90"), decimalDeApi(r.crecimiento))
    assertEquals("Damas", r.lineaLider?.nombre)
    assertTrue(r.cuadra)
    assertNull(r.r2)
  }

  @Test
  fun periodoNoValidoLlegaConNulos() {
    val json = """{"x":9,"unidades":null,"ventas":null}"""
    val p = JsonApi.decodeFromString<PeriodoValorDto>(json)
    assertNull(p.unidades)
    assertNull(p.ventas)
  }

  @Test
  fun errorDeLaApi() {
    val e = JsonApi.decodeFromString<ErrorApiDto>(leer("error-404.json"))
    assertEquals("NO_ENCONTRADO", e.error.codigo)
    assertTrue(e.error.motivos.isEmpty())

    val bloqueado =
      JsonApi.decodeFromString<ErrorApiDto>(
        """{"error":{"codigo":"CALCULO_BLOQUEADO","mensaje":"El cálculo está bloqueado.","motivos":["La participación suma 95 %; debe sumar 100 %."]}}""",
      )
    assertEquals(1, bloqueado.error.motivos.size)
  }
}
