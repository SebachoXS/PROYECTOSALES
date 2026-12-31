package ec.edu.espoch.proyecsales.datos.api

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/*
 * Modelos de la API /api/v1 (lib/api/serializar.ts y C.2).
 * - Los importes llegan como texto ("152262.00"): se convierten con decimalDeApi (BigDecimal).
 * - Los campos nuevos del Sprint 3 (r2, confiabilidad, historicos, etiqueta, tipoCoeficientes)
 *   son opcionales con valor null por defecto: la app funciona aunque la API todavía no los envíe.
 */

/** Lector de JSON de la API: ignora campos que la app no conoce (la API solo agrega campos). */
val JsonApi = Json {
  ignoreUnknownKeys = true
  explicitNulls = false
}

// ---------- Inicio de sesión ----------

@Serializable data class LoginSolicitudDto(val correo: String, val contrasena: String)

@Serializable
data class UsuarioDto(val id: String, val nombre: String, val correo: String, val rol: String)

@Serializable
data class LoginRespuestaDto(
  val token: String,
  val tipo: String,
  val expiraEn: Long,
  val usuario: UsuarioDto,
)

// ---------- Listas ----------

/** Las listas de la API vienen envueltas: { "datos": [...] }. */
@Serializable data class ListaDto<T>(val datos: List<T>)

@Serializable
data class EmpresaDto(
  val id: String,
  val nombre: String,
  val unidadMedida: String,
  val moneda: String,
)

@Serializable
data class EscenarioDto(
  val id: String,
  val nombre: String,
  val tipoPeriodo: String,
  val horizonte: Int,
)

/** Datos del escenario que acompañan a proyección, presupuesto y resumen. */
@Serializable
data class EscenarioInfoDto(
  val id: String,
  val nombre: String,
  val empresa: String,
  val unidadMedida: String,
  val moneda: String,
  val tipoPeriodo: String,
  val horizonte: Int,
)

// ---------- Proyección ----------

@Serializable data class CoeficientesDto(val a: String, val b: String)

@Serializable
data class PeriodoProyeccionDto(
  val x: Int,
  val unidades: Long,
  val valida: Boolean,
  /** Sprint 3 (C.2): "Junio"; si falta se muestra "Período X". */
  val etiqueta: String? = null,
)

@Serializable
data class HistoricoDto(val x: Int, val unidades: Long, val etiqueta: String? = null)

@Serializable
data class ProyeccionDto(
  val escenario: EscenarioInfoDto,
  val coeficientes: CoeficientesDto,
  val ecuacion: String,
  val interpretacion: String,
  val periodos: List<PeriodoProyeccionDto>,
  val totalUnidades: Long,
  val advertencias: List<String> = emptyList(),
  /** Texto con 4 decimales ("0.9907") o null (C.1). */
  val r2: String? = null,
  /** "ALTA", "MEDIA", "BAJA" o null. */
  val confiabilidad: String? = null,
  val historicos: List<HistoricoDto>? = null,
  /** "CALCULADOS" o "MANUALES" (solo si se hace HU-11). */
  val tipoCoeficientes: String? = null,
)

// ---------- Presupuesto ----------

/** Unidades y ventas de un período. Ambos son null en un período no válido (proyección negativa). */
@Serializable
data class PeriodoValorDto(
  val x: Int,
  val unidades: Long? = null,
  val ventas: String? = null,
  val etiqueta: String? = null,
)

@Serializable
data class SubcategoriaDto(
  val id: String,
  val nombre: String,
  val participacion: String,
  val precio: String,
  val periodos: List<PeriodoValorDto>,
  val totalUnidades: Long,
  val totalVentas: String,
)

@Serializable
data class LineaDto(
  val id: String,
  val nombre: String,
  val participacion: String,
  /** En una línea con subcategorías este precio no se usa (C.1): no se muestra. */
  val precio: String,
  val periodos: List<PeriodoValorDto>,
  val totalUnidades: Long,
  val totalVentas: String,
  val subcategorias: List<SubcategoriaDto> = emptyList(),
)

@Serializable data class ControlDto(val nombre: String, val cuadra: Boolean)

@Serializable
data class PresupuestoDto(
  val escenario: EscenarioInfoDto,
  val lineas: List<LineaDto>,
  val totalesPorPeriodo: List<PeriodoValorDto>,
  val totalUnidades: Long,
  val totalVentas: String,
  val controles: List<ControlDto> = emptyList(),
  val tipoCoeficientes: String? = null,
)

// ---------- Resumen ----------

@Serializable data class LineaLiderDto(val id: String, val nombre: String, val ventas: String)

@Serializable
data class ResumenDto(
  val escenario: EscenarioInfoDto,
  val ecuacion: String,
  val totalUnidades: Long,
  val totalVentas: String,
  val precioPromedio: String? = null,
  val crecimiento: String? = null,
  val lineaLider: LineaLiderDto? = null,
  val cuadra: Boolean,
  val r2: String? = null,
  val confiabilidad: String? = null,
  val tipoCoeficientes: String? = null,
)

// ---------- Errores ----------

/** Cuerpo de error de la API: { "error": { "codigo", "mensaje", "motivos"? } }. */
@Serializable data class ErrorApiDto(val error: DetalleErrorDto)

@Serializable
data class DetalleErrorDto(
  val codigo: String,
  val mensaje: String,
  val motivos: List<String> = emptyList(),
)
