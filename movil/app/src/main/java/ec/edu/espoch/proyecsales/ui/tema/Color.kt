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

/*
 * Interfaz del escenario (UI-03).
 */

/** Azul muy oscuro: final del degradado de las tarjetas destacadas (con CasiNegro). */
val AzulProfundo = Color(0xFF14245E)

/** Azul claro para textos sobre fondo oscuro. */
val AzulClaro = Color(0xFF9DB7FF)

/** Verde claro para buenas noticias sobre fondo oscuro. */
val ExitoClaro = Color(0xFF6EE7B7)

/** Barras de ventas ya realizadas (históricos). */
val BarraHistorica = Color(0xFFC9CED6)

/**
 * Colores de las líneas de producto, en este orden y sin repetir (validados para daltonismo).
 * Desde la sexta línea se usa CategoriaOtras; el nombre siempre va escrito al lado.
 */
val Categorias = listOf(Color(0xFF1E4FD8), Color(0xFFF47230), Color(0xFF0E9F8A), Color(0xFF8B5CF6), Color(0xFFC8962B))
val CategoriaOtras = Color(0xFF9AA1AC)

/** Variantes claras de aviso y error para textos y el medidor sobre fondo oscuro. */
val AvisoClaro = Color(0xFFFDBA74)
val ErrorClaro = Color(0xFFFCA5A5)
