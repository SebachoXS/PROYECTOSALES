package ec.edu.espoch.proyecsales.ui

import ec.edu.espoch.proyecsales.datos.Consultas
import ec.edu.espoch.proyecsales.datos.Mensajes
import ec.edu.espoch.proyecsales.datos.Resultado
import ec.edu.espoch.proyecsales.datos.TipoError
import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.rules.TestWatcher
import org.junit.runner.Description

val ERROR_SERVIDOR = Resultado.Error(TipoError.SERVIDOR, Mensajes.SERVIDOR)

/** Repositorio falso: cada respuesta se cambia entre llamadas y se cuentan las consultas. */
class ConsultasFalsas : Consultas {
  var empresas: Resultado<List<EmpresaDto>> = Resultado.Exito(emptyList(), 0)
  var escenarios: Map<String, Resultado<List<EscenarioDto>>> = emptyMap()
  var resumen: Resultado<ResumenDto> = ERROR_SERVIDOR
  val consultadas = mutableListOf<String>()

  override suspend fun empresas(): Resultado<List<EmpresaDto>> {
    consultadas += "empresas"
    return empresas
  }

  override suspend fun escenarios(empresaId: String): Resultado<List<EscenarioDto>> {
    consultadas += "escenarios:$empresaId"
    return escenarios[empresaId] ?: ERROR_SERVIDOR
  }

  override suspend fun resumen(escenarioId: String): Resultado<ResumenDto> {
    consultadas += "resumen:$escenarioId"
    return resumen
  }

  var presupuesto: Resultado<PresupuestoDto> = ERROR_SERVIDOR

  override suspend fun presupuesto(escenarioId: String): Resultado<PresupuestoDto> {
    consultadas += "presupuesto:$escenarioId"
    return presupuesto
  }

  var proyeccion: Resultado<ProyeccionDto> = ERROR_SERVIDOR

  override suspend fun proyeccion(escenarioId: String): Resultado<ProyeccionDto> {
    consultadas += "proyeccion:$escenarioId"
    return proyeccion
  }
}

/** viewModelScope usa Dispatchers.Main: en las pruebas se reemplaza por uno que ejecuta al instante. */
@OptIn(ExperimentalCoroutinesApi::class)
class ReglaMainDispatcher : TestWatcher() {
  override fun starting(description: Description) = Dispatchers.setMain(UnconfinedTestDispatcher())

  override fun finished(description: Description) = Dispatchers.resetMain()
}
