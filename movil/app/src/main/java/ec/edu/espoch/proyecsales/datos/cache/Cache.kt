package ec.edu.espoch.proyecsales.datos.cache

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.Upsert

/**
 * Última respuesta correcta de una consulta, para mostrarla sin conexión (HU-22).
 * `clave` = "<id del usuario>|<consulta>|<id del recurso>"; `json` es la respuesta tal como llegó.
 */
@Entity(tableName = "consulta_guardada")
data class ConsultaGuardada(@PrimaryKey val clave: String, val json: String, val consultadoEn: Long)

@Dao
interface ConsultaGuardadaDao {
  @Query("SELECT * FROM consulta_guardada WHERE clave = :clave") suspend fun obtener(clave: String): ConsultaGuardada?

  @Upsert suspend fun guardar(consulta: ConsultaGuardada)

  @Query("DELETE FROM consulta_guardada WHERE clave = :clave") suspend fun borrar(clave: String)

  @Query("DELETE FROM consulta_guardada") suspend fun borrarTodo()

  /** Borra las copias de los demás usuarios; `prefijo` es "<id del usuario>|". */
  @Query("DELETE FROM consulta_guardada WHERE substr(clave, 1, length(:prefijo)) <> :prefijo")
  suspend fun borrarExcepto(prefijo: String)
}

@Database(entities = [ConsultaGuardada::class], version = 1, exportSchema = false)
abstract class BaseDatos : RoomDatabase() {
  abstract fun consultas(): ConsultaGuardadaDao

  companion object {
    /** Una sola instancia por proceso: la crea Contenedor. */
    fun crear(context: Context): BaseDatos =
      Room.databaseBuilder(context.applicationContext, BaseDatos::class.java, "proyecsales.db").build()
  }
}
