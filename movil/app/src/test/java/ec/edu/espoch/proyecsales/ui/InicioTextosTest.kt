package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.ui.inicio.fechaLarga
import ec.edu.espoch.proyecsales.ui.inicio.iniciales
import ec.edu.espoch.proyecsales.ui.inicio.nombreRol
import ec.edu.espoch.proyecsales.ui.inicio.saludo
import ec.edu.espoch.proyecsales.ui.inicio.textoEmpresas
import ec.edu.espoch.proyecsales.ui.inicio.textoEscenarios
import java.time.LocalDateTime
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class InicioTextosTest {
  @Test
  fun saludoSegunLaHora() {
    assertEquals("Buenos días", saludo(8))
    assertEquals("Buenas tardes", saludo(15))
    assertEquals("Buenas noches", saludo(22))
    assertEquals("Buenas noches", saludo(2))
  }

  @Test
  fun inicialesDeNombres() {
    assertEquals("CA", iniciales("Calzados Andinos"))
    assertEquals("GE", iniciales("Gerente"))
    assertEquals("TS", iniciales("  textiles   sierra norte "))
    assertEquals("?", iniciales(" "))
  }

  @Test
  fun rolesEnPalabras() {
    assertEquals("Analista", nombreRol("ANALISTA"))
    assertEquals("Administrador", nombreRol("ADMINISTRADOR"))
    assertNull(nombreRol(null))
  }

  @Test
  fun cantidadesEnSingularYPlural() {
    assertEquals("1 empresa", textoEmpresas(1))
    assertEquals("3 empresas", textoEmpresas(3))
    assertEquals("1 escenario", textoEscenarios(1))
    assertEquals("0 escenarios", textoEscenarios(0))
  }

  @Test
  fun fechaCortaEnEspanol() {
    assertEquals("vie, 1 ene", fechaLarga(LocalDateTime.of(2027, 1, 1, 15, 0)))
  }
}
