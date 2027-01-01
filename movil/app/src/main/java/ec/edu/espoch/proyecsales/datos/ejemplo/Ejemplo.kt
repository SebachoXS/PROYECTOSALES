package ec.edu.espoch.proyecsales.datos.ejemplo

import ec.edu.espoch.proyecsales.datos.api.EmpresaDto
import ec.edu.espoch.proyecsales.datos.api.EscenarioDto
import ec.edu.espoch.proyecsales.datos.api.JsonApi
import ec.edu.espoch.proyecsales.datos.api.ListaDto
import ec.edu.espoch.proyecsales.datos.api.PresupuestoDto
import ec.edu.espoch.proyecsales.datos.api.ProyeccionDto
import ec.edu.espoch.proyecsales.datos.api.ResumenDto
import ec.edu.espoch.proyecsales.datos.api.UsuarioDto

/*
 * Datos de ejemplo para las vistas previas (@Preview) y las maquetas de TI-18.1.
 * Son respuestas reales de la API para el caso 1 ("Caso 1 - Sprint Review") y el caso 3
 * del seed, con ids legibles, y los campos que la API envía desde TI-10.3 (C.2): etiquetas
 * (históricos de febrero a junio, proyección de julio a septiembre), R² e históricos.
 * Desde TI-18.2 la app usa la API real.
 */
object Ejemplo {
  val usuario = UsuarioDto(id = "id-1", nombre = "Gerente", correo = "gerente@proyecsales.test", rol = "GERENTE")

  val empresas by lazy { JsonApi.decodeFromString<ListaDto<EmpresaDto>>(EMPRESAS).datos }

  val escenarios by lazy { JsonApi.decodeFromString<ListaDto<EscenarioDto>>(ESCENARIOS).datos }

  val resumenCaso1 by lazy { JsonApi.decodeFromString<ResumenDto>(RESUMEN_CASO_1) }

  val proyeccionCaso1 by lazy { JsonApi.decodeFromString<ProyeccionDto>(PROYECCION_CASO_1) }

  val presupuestoCaso1 by lazy { JsonApi.decodeFromString<PresupuestoDto>(PRESUPUESTO_CASO_1) }

  val presupuestoCaso3 by lazy { JsonApi.decodeFromString<PresupuestoDto>(PRESUPUESTO_CASO_3) }
}

private const val EMPRESAS =
  """
{"datos":[{"id":"id-2","nombre":"Calzados Andinos","unidadMedida":"pares","moneda":"USD"}]}
"""

private const val ESCENARIOS =
  """
{"datos":[{"id":"id-3","nombre":"Base","tipoPeriodo":"MENSUAL","horizonte":4},{"id":"id-4","nombre":"Caso 1 - Sprint Review","tipoPeriodo":"MENSUAL","horizonte":3},{"id":"id-5","nombre":"Caso 3 - Subcategorías","tipoPeriodo":"MENSUAL","horizonte":3}]}
"""

private const val RESUMEN_CASO_1 =
  """
{"escenario":{"id":"id-4","nombre":"Caso 1 - Sprint Review","empresa":"Calzados Andinos","unidadMedida":"pares","moneda":"USD","tipoPeriodo":"MENSUAL","horizonte":3},"ecuacion":"Y = 760 + 80X","totalUnidades":3960,"totalVentas":"152262.00","precioPromedio":"38.45","crecimiento":"12.90","lineaLider":{"id":"id-6","nombre":"Damas","ventas":"67716.00"},"cuadra":true}
"""

private const val PROYECCION_CASO_1 =
  """
{"escenario":{"id":"id-4","nombre":"Caso 1 - Sprint Review","empresa":"Calzados Andinos","unidadMedida":"pares","moneda":"USD","tipoPeriodo":"MENSUAL","horizonte":3},"coeficientes":{"a":"760.00","b":"80.00"},"ecuacion":"Y = 760 + 80X","interpretacion":"Cada mes se venden en promedio 80 pares más","r2":"0.9907","confiabilidad":"ALTA","historicos":[{"x":1,"etiqueta":"Febrero","unidades":850},{"x":2,"etiqueta":"Marzo","unidades":920},{"x":3,"etiqueta":"Abril","unidades":980},{"x":4,"etiqueta":"Mayo","unidades":1080},{"x":5,"etiqueta":"Junio","unidades":1170}],"periodos":[{"x":6,"unidades":1240,"valida":true,"etiqueta":"Julio"},{"x":7,"unidades":1320,"valida":true,"etiqueta":"Agosto"},{"x":8,"unidades":1400,"valida":true,"etiqueta":"Septiembre"}],"totalUnidades":3960,"advertencias":[]}
"""

private const val PRESUPUESTO_CASO_1 =
  """
{"escenario":{"id":"id-4","nombre":"Caso 1 - Sprint Review","empresa":"Calzados Andinos","unidadMedida":"pares","moneda":"USD","tipoPeriodo":"MENSUAL","horizonte":3},"lineas":[{"id":"id-6","nombre":"Damas","participacion":"45.00","precio":"38.00","periodos":[{"x":6,"unidades":558,"ventas":"21204.00","etiqueta":"Julio"},{"x":7,"unidades":594,"ventas":"22572.00","etiqueta":"Agosto"},{"x":8,"unidades":630,"ventas":"23940.00","etiqueta":"Septiembre"}],"totalUnidades":1782,"totalVentas":"67716.00","subcategorias":[]},{"id":"id-7","nombre":"Caballeros","participacion":"35.00","precio":"45.00","periodos":[{"x":6,"unidades":434,"ventas":"19530.00","etiqueta":"Julio"},{"x":7,"unidades":462,"ventas":"20790.00","etiqueta":"Agosto"},{"x":8,"unidades":490,"ventas":"22050.00","etiqueta":"Septiembre"}],"totalUnidades":1386,"totalVentas":"62370.00","subcategorias":[]},{"id":"id-8","nombre":"Niños","participacion":"20.00","precio":"28.00","periodos":[{"x":6,"unidades":248,"ventas":"6944.00","etiqueta":"Julio"},{"x":7,"unidades":264,"ventas":"7392.00","etiqueta":"Agosto"},{"x":8,"unidades":280,"ventas":"7840.00","etiqueta":"Septiembre"}],"totalUnidades":792,"totalVentas":"22176.00","subcategorias":[]}],"totalesPorPeriodo":[{"x":6,"unidades":1240,"ventas":"47678.00","etiqueta":"Julio"},{"x":7,"unidades":1320,"ventas":"50754.00","etiqueta":"Agosto"},{"x":8,"unidades":1400,"ventas":"53830.00","etiqueta":"Septiembre"}],"totalUnidades":3960,"totalVentas":"152262.00","controles":[{"nombre":"Suma de líneas = total proyectado","cuadra":true},{"nombre":"Ventas por líneas = ventas por períodos","cuadra":true}]}
"""

private const val PRESUPUESTO_CASO_3 =
  """
{"escenario":{"id":"id-5","nombre":"Caso 3 - Subcategorías","empresa":"Calzados Andinos","unidadMedida":"pares","moneda":"USD","tipoPeriodo":"MENSUAL","horizonte":3},"lineas":[{"id":"id-9","nombre":"Damas","participacion":"45.00","precio":"38.00","periodos":[{"x":6,"unidades":558,"ventas":"21750.00","etiqueta":"Julio"},{"x":7,"unidades":594,"ventas":"23160.00","etiqueta":"Agosto"},{"x":8,"unidades":630,"ventas":"24570.00","etiqueta":"Septiembre"}],"totalUnidades":1782,"totalVentas":"69480.00","subcategorias":[{"id":"id-10","nombre":"Botas","participacion":"30.00","precio":"55.00","periodos":[{"x":6,"unidades":167,"ventas":"9185.00","etiqueta":"Julio"},{"x":7,"unidades":178,"ventas":"9790.00","etiqueta":"Agosto"},{"x":8,"unidades":189,"ventas":"10395.00","etiqueta":"Septiembre"}],"totalUnidades":534,"totalVentas":"29370.00"},{"id":"id-11","nombre":"Casual","participacion":"50.00","precio":"35.00","periodos":[{"x":6,"unidades":279,"ventas":"9765.00","etiqueta":"Julio"},{"x":7,"unidades":297,"ventas":"10395.00","etiqueta":"Agosto"},{"x":8,"unidades":315,"ventas":"11025.00","etiqueta":"Septiembre"}],"totalUnidades":891,"totalVentas":"31185.00"},{"id":"id-12","nombre":"Sandalias","participacion":"20.00","precio":"25.00","periodos":[{"x":6,"unidades":112,"ventas":"2800.00","etiqueta":"Julio"},{"x":7,"unidades":119,"ventas":"2975.00","etiqueta":"Agosto"},{"x":8,"unidades":126,"ventas":"3150.00","etiqueta":"Septiembre"}],"totalUnidades":357,"totalVentas":"8925.00"}]},{"id":"id-13","nombre":"Caballeros","participacion":"35.00","precio":"45.00","periodos":[{"x":6,"unidades":434,"ventas":"19530.00","etiqueta":"Julio"},{"x":7,"unidades":462,"ventas":"20790.00","etiqueta":"Agosto"},{"x":8,"unidades":490,"ventas":"22050.00","etiqueta":"Septiembre"}],"totalUnidades":1386,"totalVentas":"62370.00","subcategorias":[]},{"id":"id-14","nombre":"Niños","participacion":"20.00","precio":"28.00","periodos":[{"x":6,"unidades":248,"ventas":"6944.00","etiqueta":"Julio"},{"x":7,"unidades":264,"ventas":"7392.00","etiqueta":"Agosto"},{"x":8,"unidades":280,"ventas":"7840.00","etiqueta":"Septiembre"}],"totalUnidades":792,"totalVentas":"22176.00","subcategorias":[]}],"totalesPorPeriodo":[{"x":6,"unidades":1240,"ventas":"48224.00","etiqueta":"Julio"},{"x":7,"unidades":1320,"ventas":"51342.00","etiqueta":"Agosto"},{"x":8,"unidades":1400,"ventas":"54460.00","etiqueta":"Septiembre"}],"totalUnidades":3960,"totalVentas":"154026.00","controles":[{"nombre":"Suma de líneas = total proyectado","cuadra":true},{"nombre":"Subcategorías de Damas = unidades de la línea","cuadra":true},{"nombre":"Ventas por líneas = ventas por períodos","cuadra":true}]}
"""
