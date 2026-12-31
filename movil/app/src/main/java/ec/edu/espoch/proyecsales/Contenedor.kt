package ec.edu.espoch.proyecsales

import android.content.Context
import ec.edu.espoch.proyecsales.datos.Repositorio
import ec.edu.espoch.proyecsales.datos.api.TokenActual
import ec.edu.espoch.proyecsales.datos.api.crearApi
import ec.edu.espoch.proyecsales.datos.cache.BaseDatos
import ec.edu.espoch.proyecsales.datos.sesion.SesionStore

/** Dependencias de la app creadas a mano, sin Hilt (B.2). Una sola instancia, en ProyecSalesApp. */
class Contenedor(context: Context) {
  private val token = TokenActual()

  val repositorio: Repositorio =
    Repositorio(
      api = crearApi(BuildConfig.API_BASE_URL, token),
      almacen = SesionStore(context),
      token = token,
      cache = BaseDatos.crear(context).consultas(),
    )
}
