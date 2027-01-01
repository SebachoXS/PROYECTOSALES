package ec.edu.espoch.proyecsales.ui.tema

import androidx.compose.ui.graphics.Color

/*
 * Colores de la app (C.3): los mismos de la web (app/globals.css).
 * Se declaran SOLO aquí: si el grupo cambia la paleta, se cambia en un solo lugar.
 */

/** Azul principal: botones, enlaces y elementos activos. */
val Primario = Color(0xFF1E4FD8)

/** Azul muy claro para fondos de elementos seleccionados. */
val PrimarioSuave = Color(0xFFE8EEFC)

/** Casi negro: barra superior y texto principal. */
val CasiNegro = Color(0xFF0B0D12)

/** Fondo general de las pantallas. */
val Fondo = Color(0xFFF6F7F9)

/** Superficie de tarjetas y campos. */
val Superficie = Color(0xFFFFFFFF)

/** Texto secundario (etiquetas y ayudas). */
val TextoSecundario = Color(0xFF5B6270)

/** Bordes y separadores. */
val Borde = Color(0xFFE3E6EB)

/** Estado correcto ("Cuadra", confiabilidad alta). */
val Exito = Color(0xFF067647)
val ExitoSuave = Color(0xFFE7F5EE)

/** Advertencias (confiabilidad baja, datos guardados sin conexión). */
val Aviso = Color(0xFFB54708)
val AvisoSuave = Color(0xFFFDF1E7)

/** Errores. */
val ErrorRojo = Color(0xFFD92D20)
val ErrorRojoSuave = Color(0xFFFDECEA)

/*
 * Gráfico de tendencia (HU-21): los mismos colores del gráfico de la web
 * (app/escenarios/[id]/resultados/grafico.module.css), ya validados para daltonismo.
 */

/** Ventas históricas. */
val SerieHistorica = Color(0xFF257DE0)

/** Proyección. */
val SerieProyeccion = Color(0xFFF47230)

/** Período con proyección negativa (no válido). */
val SerieNoValida = Color(0xFFDC3C3D)

/** Líneas guía del gráfico. */
val Rejilla = Color(0xFFE7E7E7)

/** Ejes y divisor entre históricos y proyección. */
val EjeGrafico = Color(0xFFC2C2C2)
