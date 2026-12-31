package ec.edu.espoch.proyecsales.ui.tema

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/** Tipografía del sistema, con títulos más marcados para las cifras del presupuesto. */
val Tipografia =
  Typography().let { base ->
    base.copy(
      headlineMedium = base.headlineMedium.copy(fontWeight = FontWeight.Bold),
      headlineSmall = base.headlineSmall.copy(fontWeight = FontWeight.Bold),
      titleLarge = base.titleLarge.copy(fontWeight = FontWeight.SemiBold),
      titleMedium = base.titleMedium.copy(fontWeight = FontWeight.SemiBold),
      labelLarge = base.labelLarge.copy(fontWeight = FontWeight.SemiBold),
      bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
    )
  }
