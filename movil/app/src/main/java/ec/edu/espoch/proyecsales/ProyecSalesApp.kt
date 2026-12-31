package ec.edu.espoch.proyecsales

import android.app.Application

class ProyecSalesApp : Application() {
  val contenedor: Contenedor by lazy { Contenedor(this) }
}
