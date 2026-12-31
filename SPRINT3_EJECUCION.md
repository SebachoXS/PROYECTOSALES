# SPRINT3_EJECUCION.md – ProyecSales, Grupo 2

> **Cómo se usa**
> 1. Sebastián copia este archivo a la raíz del repositorio y ejecuta primero **TI-00.4**, que lo sube a GitHub. Antes debe estar integrado el Pull Request pendiente del Sprint 2. **Francisco y Justin no empiezan hasta que el Pull Request de TI-00.4 esté integrado.** Sebastián puede empezar la app (TI-18.1) sin esperar esa revisión, porque va en una carpeta nueva.
> 2. Cada integrante abre el repositorio con **su propia cuenta de Claude** y con Git configurado con **su nombre y el correo de su GitHub**.
> 3. Le escribe a su Claude: **`lee SPRINT3_EJECUCION.md y ejecuta TI-09.1`** (la tarea que le toca en la tabla de la PARTE D).
> 4. Claude programa la tarea, corre las pruebas, hace el commit y el push. Luego el integrante avisa en el grupo.
>
> Antes de cada commit, lee lo que cambió Claude: cada uno debe poder explicar su parte en la Review. La nota individual considera los commits y las respuestas de cada integrante.

**Objetivo del Sprint 3:** el gerente consulta el presupuesto desde su celular, con la web y la API publicadas en internet.

**Compromiso:** 7 ítems y 18 puntos (HU-18, HU-19, HU-20, HU-22, HU-09, HU-10 e IT-02). **Reserva recomendada:** HU-11 y HU-21, 4 puntos más.

**Por qué conviene hacer esas dos reservas:** la rúbrica final del docente (sección 14.3 de la guía) pide para "Excelente" los casos **CP-01 a CP-12**, y CP-10 es HU-11 (coeficientes manuales); y en la app pide **HU-18 a HU-22**, que incluye HU-21 (gráfico en la app). HU-15 (exportar) y HU-05 (importar) quedan fuera de este plan.

**Fechas:** sábado 02/01/2027 al jueves 07/01/2027. Entrega final: viernes 08/01/2027. Las clases vuelven el lunes 04/01.

| Día | Sebastián (app móvil) | Francisco | Justin |
|---|---|---|---|
| Sáb 02/01 | TI-00.4, TI-18.1 | TI-09.1 | TI-10.1 |
| Dom 03/01 | TI-18.2, empezar TI-19.1 | TI-10.2 | TI-02.3 |
| Lun 04/01 | Terminar TI-19.1, empezar TI-20.1 | Empezar TI-11.1 | TI-10.3, TI-02.4 |
| Mar 05/01 | Terminar TI-20.1, empezar TI-22.1 | Terminar TI-11.1 | TI-00.6 |
| Mié 06/01 | Terminar TI-22.1, TI-21.1 | TI-11.2, empezar TI-00.8 | TI-00.5, TI-02.5 (al final del día) |
| Jue 07/01 | Apoyo en TI-00.7 con el celular | TI-00.7, terminar TI-00.8 | Apoyo en las correcciones |

El jueves es también la Sprint Review, si se acuerda esa fecha.

Son fechas planificadas. **Punto de corte: martes 05/01 por la noche.** Si HU-18, HU-19 y HU-20 no están en `main`, se dejan HU-21 y HU-11, y Francisco o Justin ayuda a Sebastián a terminar HU-22. La app la hace una sola persona, así que un atraso ahí mueve el APK y las pruebas.

---

## PARTE A – Instrucciones para Claude (léelas antes de cada tarea)

Cuando el usuario diga **"ejecuta TI-XX.X"**:

1. **Ubica el bloque** en la PARTE D y ejecuta **solo** esa tarea.
2. **Verifica el autor** con `git config user.name` y `git config user.email`. Debe corresponder al **Responsable** del bloque. Si no coincide, detente y pide al usuario que configure sus propios datos. Nunca hagas un commit a nombre de otro integrante.
3. **Revisa que no haya trabajo sin guardar** con `git status`. Este archivo sin confirmar es normal hasta que se integre TI-00.4: no lo incluyas en otra tarea. Si hay otros cambios que no son de esta tarea, detente y pregunta. No los borres ni uses `git stash` o `git checkout -- .` por tu cuenta.
4. **Comprueba lo que "Requiere" el bloque.** "En `main`" significa integrado (`git fetch`, luego `git log origin/main --oneline`). Si falta, detente y di qué falta y quién lo hace.
5. **Prepara la rama:**
   ```bash
   git fetch origin
   # a) la rama de la historia ya existe en GitHub:
   git checkout <rama> && git pull origin <rama> && git merge origin/main
   # b) no existe:
   git checkout main && git pull && git checkout -b <rama>
   ```
   **No saques una rama de la rama de otra historia.** En el Sprint 2 eso hizo que cuatro historias quedaran sin Pull Request propio. Si la fusión da conflictos, conserva el trabajo de ambos y explica qué elegiste. Si no está claro, pregunta.
6. **Lee el código real antes de escribir.** Los nombres de este documento salen de `main` al 31/12/2026 (commit `7723f85`). Si algo cambió, adáptate al código. Los nombres **nuevos** de la PARTE C sí son obligatorios, porque los demás dependen de ellos.
7. En tareas de la web, después de cambiar de rama: `npm install`, `npx prisma migrate dev` y `npx prisma generate`. **No ejecutes `npm run db:seed` sin preguntar:** borra y vuelve a crear las empresas de ejemplo con todos sus escenarios.
8. **Implementa** lo que pide el bloque y respeta las PARTES B y C. Si algo no está definido, elige lo más simple, márcalo con `// Supuesto:` y menciónalo al final.
9. **Comprueba** (todo debe pasar; no borres ni desactives pruebas para lograrlo):
   - Web y API: `npm test`, `npm run typecheck` y `npm run lint`; también `npm run build` si tocaste pantallas, rutas o middleware.
   - App: desde `movil/`, `./gradlew testDebugUnitTest assembleDebug` (en PowerShell, `.\gradlew.bat …`).
10. **Commit y push.** Agrega solo los archivos de la tarea y confirma que no van `.env`, `local.properties`, `keystore.properties` ni archivos `.jks`:
    ```bash
    git add <archivos de la tarea>
    git commit -m "<mensaje del bloque>"
    git push -u origin <rama>
    ```
11. Si el bloque dice **"Abre el PR"**, da al usuario el enlace `https://github.com/SebachoXS/PROYECTOSALES/compare/main...<rama>`, el título, el revisor y una descripción con los criterios PA cubiertos y el resultado de las pruebas. **Sebastián (Scrum Master) es quien revisa, aprueba e integra todos los PR**, también los suyos, con **Create a merge commit** (sin squash). Francisco y Justin son desarrolladores: no integran PR.
12. **Informe final** breve en español: archivos, criterios PA, resultado de las pruebas, qué falta comprobar a mano, supuestos y este mensaje para el grupo: *"TI-XX.X terminada y subida a `<rama>`. Ya se puede hacer: <tareas que dependían de esta>"*.

**Cuando el usuario diga "revisa el PR de HU-XX":** baja la rama, corre las pruebas, verifica cada criterio PA en la aplicación y entrega una lista de hallazgos. El usuario escribe los comentarios y aprueba desde su cuenta. No apruebes ni integres por él.

**No inventes evidencias.** Si algo no se probó en un celular, en un navegador o en el servidor, escríbelo como pendiente. Nunca uses `git push --force`.

---

## PARTE B – Reglas técnicas

### B.1 Web y API (igual que en el Sprint 2)
- Next.js 15, React 19, TypeScript, Prisma 6 con PostgreSQL, Zod, Vitest y decimal.js. No actualices a Next 16 ni a Prisma 7.
- **Una sola fuente de cálculo:** la web y la API usan `calcularPresupuesto` (por medio de `obtenerCalculo`). Prohibidos `Math.round` y `toFixed` de `number` en cálculos.
- Los ids son **texto** (cuid). `a` y `b` se muestran con **2 decimales** (pedido del ingeniero); R² con **4**, porque PA-10.1 pide 0,9907.
- Toda página de escenario llama a `exigirAccesoEscenario(id)` y toda Server Action verifica el acceso por su cuenta.
- La API solo **agrega** campos (C.2). No quites ni renombres los que ya existen.

### B.2 Aplicación móvil
- **Carpeta:** `movil/` en este mismo repositorio. Un solo módulo, `app`. Paquete `ec.edu.espoch.proyecsales`.
- **Tecnologías** (las que declara el documento del proyecto): Kotlin, Jetpack Compose con Material 3, Navigation Compose, ViewModel con `StateFlow`, Retrofit 3 con el conversor de kotlinx.serialization, Room con KSP y DataStore Preferences. Sin Hilt ni otras librerías: las dependencias se crean a mano en `Contenedor.kt`.
- **Versiones:** crea el proyecto con la plantilla *Empty Activity* de Android Studio actualizado y **conserva las versiones de Gradle, AGP, Kotlin y Compose que genera**. No las escribas de memoria. Tres cuidados:
  - Desde AGP 9, Kotlin viene integrado: **no agregues** el plugin `org.jetbrains.kotlin.android` si la plantilla no lo trae.
  - El plugin de serialización lleva la **misma versión de Kotlin** que el plugin de Compose de la plantilla.
  - Desde KSP 2.3.0 su versión ya no va atada a la de Kotlin: usa la última estable de https://github.com/google/ksp/releases. Si la compilación falla por versiones, lee el mensaje y corrige; no bajes todo el proyecto.
- `minSdk = 26` (RNF-05). `compileSdk` y `targetSdk`, los de la plantilla. La compilación usa el JDK que trae Android Studio (17 o superior).
- **Solo consulta.** La app no calcula el presupuesto ni edita datos. Muestra lo que responde la API.
- **Importes:** la API los envía como texto. Conviértelos con `BigDecimal`, nunca con `Double` ni `Float`. Solo el gráfico (TI-21.1) usa `Float`, para dibujar.
- **Capas:** pantalla → ViewModel → repositorio → API o caché. Las pantallas no llaman a Retrofit.
- **Seguridad:** la contraseña nunca se guarda. El token va en DataStore, en el almacenamiento privado de la app, con `android:allowBackup="false"`. No uses `EncryptedSharedPreferences`, porque está obsoleto. No escribas el token ni la contraseña en Logcat.
- **HTTPS obligatorio en la versión `release`.** Solo `debug` permite `http://` para probar en la computadora.

### B.3 Ramas, revisores y dueños de archivos

| Ítem | Rama | Programa | Revisa e integra |
|---|---|---|---|
| Base | `feature/TI-00-base-sprint3` | Sebastián | Sebastián |
| HU-18 | `feature/HU-18-login-app` | Sebastián | Sebastián |
| HU-19 | `feature/HU-19-resumen-app` | Sebastián | Sebastián |
| HU-20 | `feature/HU-20-detalle-app` | Sebastián | Sebastián |
| HU-22 | `feature/HU-22-sin-conexion` | Sebastián | Sebastián |
| HU-21 (reserva) | `feature/HU-21-grafico-app` | Sebastián | Sebastián |
| HU-09 | `feature/HU-09-grafico` | Francisco | Sebastián |
| HU-10 | `feature/HU-10-r2` | Justin y Francisco | Sebastián |
| HU-11 (reserva) | `feature/HU-11-coeficientes` | Francisco | Sebastián |
| IT-02 | `feature/IT-02-despliegue` y `feature/IT-02-apk` | Justin | Sebastián |
| Manual de usuario | `feature/TI-00-manual-usuario` | Justin | Sebastián |
| Manual técnico | `feature/TI-00-manual-tecnico` | Justin | Sebastián |
| Pruebas | `feature/TI-00-pruebas-sistema` | Francisco | Sebastián |
| Cierre | `feature/TI-00-cierre-sprint3` | Francisco | Sebastián |

| Archivos | Solo los modifica |
|---|---|
| `movil/**` | Sebastián, excepto la dirección pública y la firma (TI-02.4 y TI-02.5), que son de Justin |
| `lib/api/**`, `middleware.ts`, `render.yaml` | Justin |
| `app/escenarios/**`, `prisma/**` | Francisco |
| `lib/calculo/**` | Justin en HU-10; después, Francisco en HU-11 |

Excepción: en TI-11.2, Francisco agrega `tipoCoeficientes` a `lib/api/**`, cuando HU-10 ya está en `main`.

---

## PARTE C – Dominio y contratos

### C.1 R² y confiabilidad

`R² = (n·ΣXY − ΣX·ΣY)² ÷ [(n·ΣX² − (ΣX)²) · (n·ΣY² − (ΣY)²)]`

| Confiabilidad | Regla (respuesta del Product Owner) |
|---|---|
| `ALTA` | R² ≥ 0,90 |
| `MEDIA` | 0,70 ≤ R² < 0,90 |
| `BAJA` | R² < 0,70, con advertencia para revisar los históricos |

- Se clasifica con el **valor exacto**, no con el redondeado.
- Si todas las ventas son iguales, el denominador es 0: R² es `null` y se muestra "No aplica".
- Con coeficientes manuales (HU-11), R² también es `null`: mide el ajuste de la recta calculada, no de la escrita a mano. // Supuesto
- Mensaje de advertencia: "El ajuste es bajo (R² = 0,5814). Revise las ventas históricas antes de usar la proyección."

**Valores de prueba:**

| Históricos | R² (4 decimales) | Confiabilidad |
|---|---|---|
| Caso 1: 850, 920, 980, 1080, 1170 | 0,9907 | ALTA |
| Caso 2: 210, 230, 228, 255, 270, 281 | 0,9581 | ALTA |
| 100, 115, 110, 130, 125 | 0,7412 | MEDIA |
| 100, 120, 115, 140, 130 | 0,6957 | BAJA |
| 100, 130, 110, 150, 140 | 0,5814 | BAJA |
| 100, 100, 100, 100, 100 | `null` | No aplica |

```ts
// lib/calculo/tipos.ts
export type Confiabilidad = "ALTA" | "MEDIA" | "BAJA";
export type Ajuste = { r2: Decimal; confiabilidad: Confiabilidad };
```
`ResultadoCalculo` (cuando `listo: true`) agrega `ajuste: Ajuste | null`.

### C.2 Campos nuevos de la API

La ruta base sigue siendo `/api/v1`. Los seis endpoints del Sprint 2 no cambian de ruta ni pierden campos.

| Endpoint | Campos que se agregan |
|---|---|
| `/escenarios/{id}/proyeccion` | `r2` deja de ser siempre `null`: texto con 4 decimales (`"0.9907"`) o `null`. `confiabilidad`: `"ALTA"`, `"MEDIA"`, `"BAJA"` o `null`. `historicos: [{ x, etiqueta, unidades }]`. `etiqueta` en cada elemento de `periodos`. Si la confiabilidad es baja, su mensaje se suma a `advertencias` |
| `/escenarios/{id}/presupuesto` | `etiqueta` en cada elemento de `totalesPorPeriodo` |
| `/escenarios/{id}/resumen` | `r2` y `confiabilidad`, igual que arriba |
| Los tres (solo si se hace HU-11) | `tipoCoeficientes`: `"CALCULADOS"` o `"MANUALES"` |

`etiqueta` siempre es texto: "Junio", o "Período 7" si no se puede deducir. En los históricos sin etiqueta, "Período N".

La app debe funcionar aunque estos campos **falten**: en Kotlin son opcionales, con valor por defecto `null`. Así la app no espera a TI-10.3.

### C.3 Contrato de la app

```
movil/app/src/main/java/ec/edu/espoch/proyecsales/
  ProyecSalesApp.kt · MainActivity.kt · Contenedor.kt
  datos/   api/ (ApiProyecSales, Dto.kt) · cache/ (Room) · sesion/ (SesionStore) · Repositorio.kt · Resultado.kt
  ui/      tema/ · componentes/ · navegacion/ · login/ · inicio/ · resumen/ · detalle/ · grafico/
  util/    Formato.kt
```

```kotlin
// datos/Resultado.kt
enum class TipoError { SIN_CONEXION, SERVIDOR, CREDENCIALES, SESION_EXPIRADA, SIN_ACCESO, NO_ENCONTRADO, CALCULO_BLOQUEADO }

sealed interface Resultado<out T> {
    /** avisoCache != null: son datos guardados y ese fue el motivo por el que no se pudo actualizar. */
    data class Exito<T>(val datos: T, val consultadoEn: Long, val avisoCache: TipoError? = null) : Resultado<T>
    data class Error(val tipo: TipoError, val mensaje: String, val motivos: List<String> = emptyList()) : Resultado<Nothing>
}

// datos/Repositorio.kt
suspend fun iniciarSesion(correo: String, contrasena: String): Resultado<UsuarioDto>
suspend fun cerrarSesion()
suspend fun empresas(): Resultado<List<EmpresaDto>>
suspend fun escenarios(empresaId: String): Resultado<List<EscenarioDto>>
suspend fun resumen(escenarioId: String): Resultado<ResumenDto>
suspend fun presupuesto(escenarioId: String): Resultado<PresupuestoDto>
suspend fun proyeccion(escenarioId: String): Resultado<ProyeccionDto>
```

Las cinco consultas pasan por **una sola función privada**, `consultar(clave, serializador, llamada)`. Ahí se traducen los errores y ahí agrega TI-22.1 la caché, sin tocar las pantallas.

**Errores de la API → mensaje en la app:**

| Situación | `TipoError` | Qué ve el gerente |
|---|---|---|
| Sin red o servidor inalcanzable (`IOException`) | `SIN_CONEXION` | "Sin conexión. Revisa tu internet." y **Reintentar** |
| 5xx, o respuesta que no es el JSON esperado | `SERVIDOR` | "El servidor no está disponible. Intenta de nuevo en un momento." y **Reintentar** |
| 401 `CREDENCIALES` | `CREDENCIALES` | "Correo o contraseña incorrectos" |
| 400 `DATOS_INVALIDOS` al iniciar sesión | `CREDENCIALES` | "Revisa el correo y la contraseña" |
| 401 `TOKEN_EXPIRADO` o `NO_AUTENTICADO` | `SESION_EXPIRADA` | Vuelve al inicio de sesión: "Tu sesión expiró. Inicia sesión de nuevo." (PA-16.3) |
| 403 `SIN_ACCESO` | `SIN_ACCESO` | "No tienes acceso a esta empresa" |
| 404 `NO_ENCONTRADO` | `NO_ENCONTRADO` | "Este escenario ya no existe" |
| 422 `CALCULO_BLOQUEADO` | `CALCULO_BLOQUEADO` | "El presupuesto no se puede calcular", con la lista de `motivos` y "Se corrige en la aplicación web" |

**Pantallas:**

| Pantalla | Contenido |
|---|---|
| Inicio de sesión | Correo, contraseña con opción de mostrarla, botón Ingresar, indicador de carga y mensaje de error |
| Inicio | Nombre del usuario, sus empresas y, al tocar una, sus escenarios. Si solo tiene una empresa, aparece abierta. Botón Cerrar sesión |
| Resumen | Empresa y escenario; ventas brutas totales, unidades, precio promedio, crecimiento, línea líder, ecuación, confiabilidad (R²) y estado "Cuadra". Botones Ver detalle y Ver gráfico |
| Detalle | Selector de período ("Total", "Junio", "Julio"…). Por línea: unidades y ventas, con sus subcategorías. Fila de totales |
| Gráfico (HU-21) | Históricos, recta y proyección, con la ecuación |

**Toques hasta el resumen (PA-19.3):** después de ingresar, empresa (1) y escenario (2). Máximo 3.

**Formato** (igual que en la web, `lib/formato.ts`): coma decimal, separador de miles U+202F y moneda después del importe: `152 262,00 USD`, `3 960 pares`, `12,90 %`. Los `null` se muestran "No aplica"; en los períodos no válidos, "—".

**Colores:** usa los de la web actual (`app/globals.css`): primario `#1E4FD8`, casi negro `#0B0D12`, fondo `#F6F7F9`, éxito `#067647`, aviso `#B54708`, error `#D92D20`. Decláralos **solo** en `ui/tema/Color.kt`, porque el grupo todavía no confirma la paleta definitiva y así se cambia en un solo lugar. Desactiva los colores dinámicos de Android.

### C.4 Coeficientes manuales (HU-11, reserva)

- `Escenario` agrega `tipoCoeficientes` (`"CALCULADOS"` por defecto, o `"MANUALES"`), `aManual` y `bManual` (`Decimal(14,4)`, opcionales). `Calculo` agrega `tipoCoeficientes`.
- Con `MANUALES`, la proyección usa `aManual + bManual·X`. Lo demás (distribución, ventas, resumen) sigue igual. Se mantiene el mínimo de 5 períodos.
- La web siempre muestra cuál se usa: "Coeficientes calculados" o "Coeficientes ingresados manualmente".

**CP-10 – caso 1 con a = 766 y b = 80:**

| Concepto | X = 6 | X = 7 | X = 8 | Total |
|---|---|---|---|---|
| Unidades | 1 246 | 1 326 | 1 406 | **3 978** |
| Damas / Caballeros / Niños | 561 / 436 / 249 | 597 / 464 / 265 | 633 / 492 / 281 | 1 791 / 1 392 / 795 |
| Ventas totales | 47 910,00 | 50 986,00 | 54 062,00 | **152 958,00** |

Precio promedio 38,45; crecimiento 12,84 %; línea líder Damas.

### C.5 Valores que debe mostrar la app

| | Caso 1 (escenario "Base") | Caso 3 (Subcategorías) |
|---|---|---|
| Ventas brutas | 152 262,00 USD | 154 026,00 USD |
| Unidades | 3 960 pares | 3 960 pares |
| Precio promedio | 38,45 | 38,90 |
| Crecimiento | 12,90 % | 12,93 % |
| Línea líder | Damas | Damas |
| Junio: unidades y ventas | 1 240 · 47 678,00 | 1 240 · 48 224,00 |
| Damas en junio | 558 · 21 204,00 | 558 · 21 750,00 (Botas 167, Casual 279, Sandalias 112) |

El usuario `gerente@proyecsales.test` solo ve Calzados Andinos.

**Fuera de este sprint:** edición de datos desde la app, notificaciones, iOS, descuentos, contado y crédito, HU-05, HU-15, alerta de disponibilidad y recálculo con confirmación.

---

## PARTE D – Tareas

**Reparto.** Sebastián hace toda la app móvil. El resto se repartió entre Francisco y Justin: es una propuesta, confírmenla antes de empezar. Cambia la responsabilidad de la sección 1.4 del documento, donde la app era de Justin.

| Tarea | Responsable | Ítem | Requiere | Horas |
|---|---|---|---|---|
| TI-00.4 Base del Sprint 3 | Sebastián | Base | PR de TI-00.3 en `main` | 2 |
| TI-18.1 Proyecto Android y pantallas base | Sebastián | HU-18 | — | 4 |
| TI-18.2 Inicio y cierre de sesión en la app | Sebastián | HU-18 (cierra) | TI-18.1 | 4 |
| TI-19.1 Empresas, escenarios y resumen | Sebastián | HU-19 (cierra) | HU-18 en `main` | 4 |
| TI-20.1 Detalle por línea y período | Sebastián | HU-20 (cierra) | HU-19 en `main` | 4 |
| TI-22.1 Errores y falta de conexión | Sebastián | HU-22 (cierra) | HU-19 en `main` | 4 |
| TI-21.1 Gráfico en la app | Sebastián | HU-21, reserva (cierra) | HU-10 y HU-20 en `main` | 3 |
| TI-10.1 Motor de R² | Justin | HU-10 | TI-00.4 en `main` | 2 |
| TI-09.1 Completar el gráfico web | Francisco | HU-09 (cierra) | TI-00.4 en `main` | 2 |
| TI-02.3 Preparar la web para producción | Justin | IT-02 | TI-00.4 en `main` | 3 |
| TI-10.2 R² en la web | Francisco | HU-10 | TI-10.1 (en `feature/HU-10-r2`) y HU-09 en `main` | 2 |
| TI-10.3 Campos nuevos de la API | Justin | HU-10 (cierra) | TI-10.2 | 2 |
| TI-02.4 Publicar en Render | Justin | IT-02 | TI-02.3 en `main` | 2 |
| TI-11.1 Motor y datos de coeficientes manuales | Francisco | HU-11, reserva | HU-10 en `main` | 3 |
| TI-11.2 Pantalla de coeficientes manuales | Francisco | HU-11, reserva (cierra) | TI-11.1 | 2 |
| TI-00.6 Manual técnico | Justin | Entrega | TI-02.4 | 3 |
| TI-00.5 Manual de usuario | Justin | Entrega | HU-20 en `main`; HU-22 para terminar | 3 |
| TI-02.5 APK firmado | Justin | IT-02 (cierra) | TI-02.4 y todas las historias de la app en `main` | 2 |
| TI-00.7 Pruebas del sistema y tiempos | Francisco | Entrega | TI-02.5 | 3 |
| TI-00.8 Cierre del sprint | Francisco | Cierre | TI-00.7 para terminar | 3 |

Horas: Sebastián 25, Francisco 15, Justin 17. Total 57, de las cuales 8 son de reserva. Sebastián tiene unas 21 horas disponibles (6 días de 4 horas, menos 3 de eventos Scrum): sin HU-21 queda en 22. Por eso conviene que adelante TI-18.1.

---

### TI-00.4 – Base del Sprint 3
- **Responsable:** Sebastián · **Rama:** `feature/TI-00-base-sprint3` · **Abre el PR**
- **Antes de empezar:** el Pull Request de `feature/TI-00-cierre-sprint2` (TI-00.3) debe estar integrado en `main`. Si no lo está, detente y dale al usuario el enlace.
- **Hacer:**
  1. Desde `main` actualizado, comprueba pruebas, tipos, lint y `npm run build`.
  2. Verifica que este archivo esté en la raíz (el usuario lo copia ahí antes de empezar) e inclúyelo en el commit. Cambia `CLAUDE.md` para que diga: "Antes de cualquier tarea lee `SPRINT3_EJECUCION.md` y sigue la PARTE A. Responde en español."
  3. En `.gitignore` agrega: `movil/.gradle/`, `movil/local.properties`, `movil/keystore.properties`, `movil/.kotlin/`, `*.jks`, `*.keystore`, `*.apk` y `*.aab`.
  4. README: enlace a la guía del Sprint 3 y las ramas de B.3.
- **Dile al usuario que haga esto en GitHub** (Settings → Rules o Branches): proteger `main` para exigir un Pull Request antes de integrar. **Sin aprobaciones obligatorias:** GitHub no deja aprobar el PR propio y Sebastián integra también los suyos. El acuerdo es que solo Sebastián pulsa *Merge*.
- **Commit:** `TI-00.4: base y guía de ejecución del Sprint 3`
- **PR:** "TI-00.4: Base del Sprint 3" → **Sebastián**

### TI-18.1 – Proyecto Android y pantallas base
- **Responsable:** Sebastián · **Rama:** `feature/HU-18-login-app` · **Requiere:** nada; puede empezar aunque TI-00.4 siga en revisión
- **Aquí empieza Android Studio. Pasos a mano (el usuario):**
  1. Claude crea primero la rama, según la PARTE A.
  2. Android Studio actualizado → **New Project** → *Phone and Tablet* → **Empty Activity** (la de Compose, no "Empty Views Activity").
  3. Name `ProyecSales` · Package name `ec.edu.espoch.proyecsales` · Save location `<carpeta del repositorio>\movil` · Minimum SDK **API 26** · Build configuration language **Kotlin DSL**. Si pregunta por Git, no crear otro repositorio dentro.
  4. Esperar a que termine la sincronización y ejecutar la app vacía con ▶ en un emulador o en el celular. Si aparece la pantalla de saludo, el entorno funciona.
  5. Volver a Claude y escribir: "el proyecto Android ya está creado, continúa TI-18.1". Android Studio queda abierto para ver los `@Preview` y ejecutar la app.
- **Hacer:**
  - En `movil/.gitignore`, agrega `keystore.properties`, `*.jks`, `*.keystore`, `*.apk`, `*.aab` y `.kotlin/`, además de lo que trae la plantilla.
  - Dependencias de B.2 en `gradle/libs.versions.toml`. Comprueba que compila **antes** de seguir.
  - `buildConfig = true` y `BuildConfig.API_BASE_URL` por tipo de compilación, siempre terminada en `/api/v1/`:
    - `debug`: la propiedad `api.url` de `local.properties`; si falta, `http://10.0.2.2:3000/api/v1/` (la computadora vista desde el emulador).
    - `release`: la propiedad `api.url.release` de `gradle.properties`, que Justin completa en TI-02.4. Si falta o no empieza con `https://`, `assembleRelease` debe fallar con un mensaje claro; las compilaciones `debug` no.
  - Permiso `INTERNET`, `allowBackup="false"` y tráfico `http://` permitido solo en `app/src/debug/`.
  - Tema con los colores de C.3, `util/Formato.kt` y `Dto.kt` con todos los modelos de la API (los campos de C.2, opcionales). `Json { ignoreUnknownKeys = true }`.
  - Las pantallas de Inicio de sesión, Inicio, Resumen y Detalle con **datos de ejemplo** del caso 1 y un `@Preview` por pantalla. Estas son las maquetas que pide la sección 11.5 del documento: dile al usuario que guarde una captura de cada una.
  - Pruebas: `FormatoTest` (152262.00 → `152 262,00 USD`, 0, negativos, `null`) y `DtoTest` (leer el JSON del caso 1 con y sin los campos nuevos).
- **Commit:** `TI-18.1: proyecto Android con tema, modelos de la API y pantallas base`

### TI-18.2 – Inicio y cierre de sesión en la app
- **Responsable:** Sebastián · **Rama:** `feature/HU-18-login-app` · **Requiere:** TI-18.1 · **Abre el PR**
- **Hacer:**
  - `ApiProyecSales` con los seis endpoints. Un interceptor de OkHttp agrega `Authorization: Bearer`, excepto en el login. Tiempos de espera: conexión 30 s, lectura **90 s**, porque el servidor gratuito tarda cerca de un minuto en despertar. Si pasan 5 segundos, la pantalla dice "Conectando con el servidor. La primera vez puede tardar un minuto."
  - `SesionStore` (DataStore): token y datos del usuario. Nunca la contraseña.
  - `Repositorio.iniciarSesion` y `cerrarSesion`, y `consultar` con la traducción de errores de C.3.
  - Navegación: con token guardado abre Inicio; sin token, Inicio de sesión. Un 401 de sesión borra el token y vuelve al login con su mensaje. Cerrar sesión no permite volver con el botón Atrás.
  - Entran los tres roles, porque la API los acepta; la app es de solo consulta para todos. // Supuesto
  - Pruebas con MockWebServer: login correcto, credenciales incorrectas, token vencido, 500, respuesta HTML y sin conexión.
- **Comprobar a mano** en el emulador, con `npm run dev`: `gerente@proyecsales.test` entra; clave incorrecta muestra el mensaje; cerrar sesión vuelve al login; con `JWT_EXPIRES_IN="5s"` temporal en `.env`, la app pide iniciar sesión de nuevo (la parte de la app de PA-16.3).
- **Criterios:** PA-18.1, PA-18.2, PA-18.3, PA-16.3
- **Commit:** `TI-18.2: inicio y cierre de sesión en la app con token`
- **PR:** "HU-18: Inicio de sesión en la app" → **Sebastián**

### TI-19.1 – Empresas, escenarios y resumen en la app
- **Responsable:** Sebastián · **Rama:** `feature/HU-19-resumen-app` · **Requiere:** HU-18 en `main` · **Abre el PR**
- **Hacer:**
  - En el repositorio, las cinco consultas de C.3, incluidas `presupuesto` y `proyeccion`, que usarán HU-20 y HU-21.
  - Componente común `EstadoConsulta` en `ui/componentes/`: cargando, error con **Reintentar**, vacío y contenido. Las demás pantallas lo reutilizan.
  - Pantallas Inicio y Resumen con datos reales y su ViewModel. Deslizar para actualizar.
  - Mensajes para lista vacía: "No tienes empresas asignadas. Pídelas al administrador." y "Esta empresa todavía no tiene escenarios."
  - Un 422 muestra los motivos, no una pantalla vacía.
  - Si la API envía `tipoCoeficientes: "MANUALES"` (HU-11), el Resumen lo indica: "Coeficientes ingresados manualmente".
  - Pruebas del ViewModel con un repositorio falso: éxito, vacío, 422 y error de servidor.
- **Comprobar a mano:** el gerente ve solo Calzados Andinos; los valores de C.5 para los casos 1 y 3 son iguales a los de la pestaña Resumen de la web; contar los toques.
- **Criterios:** PA-19.1, PA-19.2, PA-19.3 (RNF-08)
- **Commit:** `TI-19.1: selección de empresa y escenario con el resumen del presupuesto`
- **PR:** "HU-19: Seleccionar empresa y escenario y ver el resumen" → **Sebastián**

### TI-20.1 – Detalle por línea y período en la app
- **Responsable:** Sebastián · **Rama:** `feature/HU-20-detalle-app` · **Requiere:** HU-19 en `main` · **Abre el PR**
- **Hacer:**
  - `ui/detalle/`: `DetalleViewModel` y `DetalleScreen` con `repositorio.presupuesto(id)`.
  - Selector de período con las etiquetas de la API y "Total" como opción inicial. Si falta la etiqueta, "Período X".
  - Por línea: nombre, participación, unidades y ventas. Las subcategorías se despliegan bajo su línea. En las líneas con subcategorías no se muestra el precio de la categoría, porque no se usa.
  - Fila de totales con los valores **que envía la API** y el estado de los controles de cuadre.
  - Período no válido: "—" y la nota "Proyección negativa: no se distribuye".
  - Pruebas del ViewModel: total, un período, caso 3 con subcategorías y período con `null`.
- **Comprobar a mano:** junio y total de los casos 1 y 3 (C.5); el total coincide con el Resumen; letra grande del sistema sin cortes.
- **Criterios:** PA-20.1, PA-20.2, PA-20.3
- **Commit:** `TI-20.1: detalle por línea, subcategoría y período en la app`
- **PR:** "HU-20: Detalle por línea y período en la app" → **Sebastián**

### TI-22.1 – Manejo de errores y falta de conexión
- **Responsable:** Sebastián · **Rama:** `feature/HU-22-sin-conexion` · **Requiere:** HU-19 en `main` · **Abre el PR**
- **Hacer:**
  - Room con una sola tabla, `consulta_guardada`: `clave` (texto, clave primaria), `json` y `consultadoEn` (milisegundos). La clave incluye el id del usuario, la consulta y el id del recurso.
  - Dentro de `consultar`: si responde bien, guarda y devuelve. Si falla con `SIN_CONEXION` o `SERVIDOR` y hay copia, devuelve la copia con `avisoCache`. **Los demás errores nunca muestran la copia**, y con `SIN_ACCESO` o `NO_ENCONTRADO` además se borra.
  - Aviso visible sobre el contenido: "Sin conexión. Datos del 05/01/2027, 18:30." y **Reintentar**. Sin copia: el mensaje de C.3 y Reintentar.
  - Cerrar sesión borra el token y todas las copias. Si la sesión vence se borra solo el token; si luego entra otro usuario, se borran las copias del anterior.
  - Pruebas de `consultar`: guarda, usa la copia sin red, no la usa con 403 ni 401, JSON dañado y separación por usuario.
- **Comprobar a mano (CP-15):** abrir el resumen, activar el modo avión y actualizar: aviso, fecha y último dato. Cerrar la app y abrirla sin red. Quitar el modo avión y Reintentar. Apagar el servidor local. En ningún caso la app se cierra.
- **Criterios:** PA-22.1, PA-22.2, PA-22.3 (CP-15)
- **Commit:** `TI-22.1: aviso sin conexión, reintento y último dato consultado`
- **PR:** "HU-22: Manejo de errores y falta de conexión" → **Sebastián**

### TI-21.1 – Gráfico de tendencia en la app *(reserva)*
- **Responsable:** Sebastián · **Rama:** `feature/HU-21-grafico-app` · **Requiere:** HU-10 y HU-20 en `main` · **Abre el PR**
- **Hacer:** `ui/grafico/` con `repositorio.proyeccion(id)`, dibujado en un `Canvas` de Compose, sin librerías. Históricos, recta y proyección diferenciada, leyenda, etiquetas de los períodos, unidad, ecuación y R². Se adapta al ancho y a la pantalla horizontal. Descripción para lectores de pantalla. Si faltan `historicos`, un mensaje en lugar del gráfico. Las funciones que convierten valores a posiciones van aparte y con pruebas.
- **Criterios:** PA-21.1, PA-21.2, PA-21.3
- **Commit:** `TI-21.1: gráfico de tendencia en la app`
- **PR:** "HU-21: Gráfico de tendencia en la app" → **Sebastián**

### TI-10.1 – Motor de R²
- **Responsable:** Justin · **Rama:** `feature/HU-10-r2` · **Requiere:** TI-00.4 en `main`
- **Hacer:**
  - `lib/calculo/ajuste.ts`: `calcularAjuste(unidades: number[]): Ajuste | null` con la fórmula de C.1 en `Decimal`, `clasificarR2(r2)` y `advertenciaAjuste(ajuste): string | null`. Expórtalas en `lib/calculo/index.ts`.
  - En `calcularPresupuesto`, devolver `ajuste`.
  - **No** agregues R² a la base ni a la huella: sale siempre de los históricos, así que los cálculos guardados también pueden mostrarlo con `calcularAjuste(calculo.historicos…)`. // Supuesto: valor derivado, no se guarda.
  - `tests/calculo/ajuste.test.ts`: las seis filas de C.1 y los límites exactos 0,90 y 0,70 en `clasificarR2`.
- **Criterios:** PA-10.1, PA-10.2, PA-10.3 (motor)
- **Commit:** `TI-10.1: coeficiente R² con clasificación de confiabilidad`

### TI-09.1 – Completar el gráfico de tendencia en la web
- **Responsable:** Francisco · **Rama:** `feature/HU-09-grafico` · **Requiere:** TI-00.4 en `main` · **Abre el PR**
- **Situación:** el gráfico **ya existe** (`app/escenarios/[id]/resultados/GraficoTendencia.tsx`, hecho antes de este sprint). Ya muestra los puntos, la recta y la proyección diferenciada. **No lo rehagas ni instales una librería.** Falta PA-09.3: el eje Y no indica la unidad.
- **Hacer:**
  - Título del eje Y con la unidad de la empresa ("Unidades vendidas (pares)") y del eje X con el tipo de período ("Período (mes)").
  - En el eje X, mostrar la etiqueta ("Enero"… "Agosto") cuando quepa y el número cuando no. Que no se encimen con 24 históricos y horizonte 12.
  - Que el tooltip de los períodos proyectados use su etiqueta ("Junio"), no solo "Período 6".
  - Revisarlo con los casos 1 y 2, con una proyección negativa y en una pantalla de 360 px de ancho.
- **Criterios:** PA-09.1, PA-09.2, PA-09.3
- **Commit:** `TI-09.1: ejes con período y unidad en el gráfico de tendencia`
- **PR:** "HU-09: Gráfico de tendencia en la web" → **Sebastián**. En la descripción aclara qué existía y qué se agregó.

### TI-02.3 – Preparar la web y la API para producción
- **Responsable:** Justin · **Rama:** `feature/IT-02-despliegue` · **Requiere:** TI-00.4 en `main` · **Abre el PR**
- **Hacer:**
  1. `render.yaml` en la raíz. Confirma los campos en https://render.com/docs/blueprint-spec antes de subirlo:
     ```yaml
     databases:
       - name: proyecsales-db
         plan: free
         region: virginia
         postgresMajorVersion: "16"
     services:
       - type: web
         name: proyecsales
         runtime: node
         plan: free
         region: virginia
         branch: main
         buildCommand: npm ci --include=dev && npx prisma generate && npx prisma migrate deploy && npm run build
         startCommand: npm start
         healthCheckPath: /api/v1/openapi.json
         buildFilter:
           ignoredPaths: ["movil/**", "docs/**", "*.md"]
         envVars:
           - key: NODE_VERSION
             value: "22"
           - key: DATABASE_URL
             fromDatabase: { name: proyecsales-db, property: connectionString }
           - key: JWT_SECRET
             generateValue: true
           - key: JWT_EXPIRES_IN
             value: 8h
     ```
     Las migraciones van en el `buildCommand` porque el `preDeployCommand` de Render solo existe en planes de pago. **El seed nunca va ahí:** borraría datos en cada publicación.
  2. **Redirecciones detrás del proxy.** Hay reportes de aplicaciones Next.js en Render que redirigen a `localhost:10000`. En `middleware.ts`, arma las dos redirecciones a `/login` con `process.env.RENDER_EXTERNAL_URL ?? request.url` como base. Agrega una prueba.
  3. **Duración de la sesión.** `expiraEn: 28800` y el `maxAge` de la cookie están escritos a mano. Haz que salgan del mismo valor que `JWT_EXPIRES_IN`.
  4. En `lib/api/openapi.ts`, quita `Demo2026*` del ejemplo: la documentación será pública.
  5. Prueba la versión de producción en local: `npm run build`, `npm start` y revisar login, resultados, `/api/v1/docs` y `/api/v1/openapi.json`.
  6. `docs/despliegue.md`: pasos de TI-02.4, variables de entorno (sin valores), límites del plan gratuito y problemas comunes.
- **Commit:** `TI-02.3: configuración de despliegue en Render y ajustes de producción`
- **PR:** "IT-02 (parte 1): Preparar el despliegue" → **Sebastián**

### TI-10.2 – R² en la web
- **Responsable:** Francisco · **Rama:** `feature/HU-10-r2` · **Requiere:** TI-10.1 (subida a `feature/HU-10-r2`; no tiene PR propio) y HU-09 en `main`
- **Hacer:**
  - En Resultados, un indicador "Confiabilidad (R²)" con el valor de 4 decimales y su clasificación. Usa los históricos **del cálculo que se está viendo**, para que también sea correcto en los anteriores (`?calculo=id`). En los cálculos antiguos con X centrada el R² es el mismo.
  - En Resumen, el mismo indicador con `resultado.ajuste`.
  - Si es baja, la advertencia de C.1 con la clase `aviso` y un enlace a Históricos. Si es `null`, "No aplica".
  - La clasificación se lee en texto, no solo por color.
- **Criterios:** PA-10.1, PA-10.2, PA-10.3
- **Commit:** `TI-10.2: indicador R² con advertencia en resultados y resumen`

### TI-10.3 – Campos nuevos de la API
- **Responsable:** Justin · **Rama:** `feature/HU-10-r2` · **Requiere:** TI-10.2 · **Abre el PR**
- **Hacer:** los campos de C.2 en `lib/api/serializar.ts` (usa `etiquetasProyectadas`), en `lib/api/openapi.ts` y en `docs/pruebas-api.md`. Amplía `tests/serializar.test.ts` y `tests/openapi.test.ts` con el caso 1: `r2` `"0.9907"`, `confiabilidad` `"ALTA"`, Junio / Julio / Agosto y los 5 históricos. Comprueba que ningún campo anterior cambió. No agregues `tipoCoeficientes`: eso es de HU-11.
- **Criterios:** PA-10.1 (API) y PA-17.3 (se mantiene)
- **Commit:** `TI-10.3: R², etiquetas e históricos en la API`
- **PR:** "HU-10: Indicador R² con advertencia" → **Sebastián**

### TI-02.4 – Publicar en Render
- **Responsable:** Justin · **Rama:** `feature/IT-02-apk` · **Requiere:** TI-02.3 en `main`
- **La mayor parte la hace el usuario en su cuenta.** Claude lo guía y comprueba el resultado. Las claves no se pegan en el chat.
- **Hacer:**
  1. Sebastián, dueño del repositorio, autoriza a Render en GitHub para el repositorio `PROYECTOSALES`. En Render: **New → Blueprint**, conectar el repositorio y aplicar `render.yaml`. Si el nombre `proyecsales` está ocupado, Render le agrega un sufijo: usen la URL que aparezca. Si Justin no ve el repositorio desde su cuenta, este paso se hace con la cuenta de Render de Sebastián.
  2. **Datos de ejemplo, una sola vez**, desde la computadora de Justin y con la **External Database URL**. El usuario ejecuta en PowerShell:
     ```powershell
     $env:DATABASE_URL = "<External Database URL>"
     $env:SEED_PASSWORD = "<contraseña nueva y fuerte, distinta de Demo2026*>"
     npm run db:seed
     Remove-Item Env:DATABASE_URL, Env:SEED_PASSWORD
     ```
     Antes de ejecutarlo, confirmen que la URL es la de Render: el seed borra las empresas de ejemplo de la base a la que apunte.
  3. Comprobar en la URL pública: login del administrador, caso 1 con 152 262,00, `/api/v1/docs`, 401 sin token (CP-13) y 403 del gerente con Empresa Trimestral (CP-14). Sin sesión, `/` debe llevar a `/login` en la **misma dirección pública**.
  4. Escribir la URL en `api.url.release` de `movil/gradle.properties` (termina en `/api/v1/`) y en el README. Avisar a Sebastián y a Francisco. Si HU-18 todavía no está en `main`, la carpeta `movil/` no existe: escribe la URL solo en el README y completa la de la app cuando se integre.
- **Límites del plan gratuito:** el servicio se duerme tras 15 minutos sin uso y tarda cerca de un minuto en despertar; ábranlo **5 minutos antes** de cada demostración. La base gratuita **vence 30 días después de crearla** y no tiene respaldos: anoten la fecha en `docs/despliegue.md`.
- **Commit:** `TI-02.4: dirección pública de la web y la API`

### TI-11.1 – Motor y datos de coeficientes manuales *(reserva)*
- **Responsable:** Francisco · **Rama:** `feature/HU-11-coeficientes` · **Requiere:** HU-10 en `main`
- **Hacer:**
  - Migración `coeficientes_manuales` con los campos de C.4 y una restricción `CHECK` como las existentes: si es `MANUALES`, `aManual` y `bManual` son obligatorios. Los datos actuales quedan en `CALCULADOS`.
  - `calcularPresupuesto` acepta `coeficientesManuales?: { a: ValorNumerico; b: ValorNumerico }` y devuelve `tipoCoeficientes`. Con manuales, `ajuste` es `null`.
  - Pasa el dato en **todos** los lugares que calculan: busca los usos de `calcularPresupuesto`, `resumirEntrada`, `prepararCalculo` y `registrarCalculo`. Si se olvida uno, las tarjetas de Empresas mostrarán otra proyección.
  - En `huellaEntrada`, incluye los coeficientes **solo si son manuales**. Así no cambian las huellas guardadas.
  - `duplicarEscenario` copia los tres campos nuevos, porque duplicar copia los supuestos (PA-03.3).
  - `tests/calculo/coeficientesManuales.test.ts`: CP-10 completo (C.4), pendiente negativa y huella igual a la anterior cuando son calculados.
- **Criterios:** PA-11.2 (CP-10, motor)
- **Commit:** `TI-11.1: cálculo con coeficientes a y b manuales`

### TI-11.2 – Pantalla de coeficientes manuales *(reserva)*
- **Responsable:** Francisco · **Rama:** `feature/HU-11-coeficientes` · **Requiere:** TI-11.1 · **Abre el PR**
- **Hacer:**
  - En el formulario del escenario (crear y editar): "Coeficientes calculados" (por defecto) o "Ingresar a y b". Con la segunda, los dos campos son obligatorios, aceptan coma o punto, hasta 4 decimales y negativos. Al guardar se registra el cálculo y la bitácora, como hoy.
  - En Resultados y Resumen, una insignia con la opción usada. Con manuales: oculta la sección de pares e impares, y la tabla de proyección usa `a` y `b` manuales (hoy usa los de pares e impares cuando existen). El detalle de cómo se calculan `a` y `b` se reemplaza por "Coeficientes ingresados manualmente". R²: "No aplica".
  - `tipoCoeficientes` en la API y en el OpenAPI (C.2). La app ya lo muestra si viene (TI-19.1).
- **Comprobar a mano** con una copia del caso 1: a = 766 y b = 80 dan 1 246 / 1 326 / 1 406 y 152 958,00; al volver a calculados, 152 262,00.
- **Criterios:** PA-11.1, PA-11.2, PA-11.3
- **Commit:** `TI-11.2: elección de coeficientes calculados o manuales`
- **PR:** "HU-11: Coeficientes manuales" → **Sebastián**

### TI-00.6 – Manual técnico
- **Responsable:** Justin · **Rama:** `feature/TI-00-manual-tecnico` · **Requiere:** TI-02.4 · **Abre el PR**
- **Hacer:** `docs/MANUAL_TECNICO.md` con los **8 capítulos que exige la sección 12.4 de la guía del docente**: 1) introducción y objetivos; 2) arquitectura, con diagrama de componentes; 3) diagrama de clases y modelo de datos; 4) desarrollo de los sprints; 5) diseño de interfaces; 6) API, con parámetros, respuestas y códigos de error; 7) instalación y despliegue, con variables de entorno y problemas comunes; 8) anexos. Sale del código y de `docs/`, no de memoria. Los diagramas, en Mermaid. Lo que dependa de tareas sin terminar se marca "Por completar" y se cierra en TI-00.8.
- **Commit:** `TI-00.6: manual técnico del sistema`
- **PR:** "TI-00.6: Manual técnico" → **Sebastián**

### TI-00.5 – Manual de usuario
- **Responsable:** Justin · **Rama:** `feature/TI-00-manual-usuario` · **Requiere:** HU-20 en `main` para empezar; HU-22 para la parte sin conexión · **Abre el PR**
- **Hacer:** `docs/MANUAL_USUARIO.md`, en lenguaje sencillo y para quien no programa: administrador (usuarios y empresas asignadas); analista (empresa, escenario, históricos, líneas, subcategorías, resultados y resumen, y qué hacer cuando el cálculo se bloquea); gerente (instalar el APK, iniciar sesión, resumen, detalle, uso sin conexión y mensajes de error). Con los pasos numerados y el lugar marcado de cada captura, que toma el usuario. No incluyas contraseñas reales.
- **Commit:** `TI-00.5: manual de usuario de la web y la app`
- **PR:** "TI-00.5: Manual de usuario" → **Sebastián**

### TI-02.5 – APK firmado
- **Responsable:** Justin · **Rama:** `feature/IT-02-apk` · **Requiere:** TI-02.4 y todas las historias de la app en `main` · **Abre el PR**
- **Hacer:**
  1. **El usuario** crea la clave en Android Studio (Build → Generate Signed App Bundle or APK → Create new), **fuera del repositorio**. Guarda una copia del `.jks` y de las contraseñas en un lugar seguro y entrega otra a Sebastián en persona, no por el chat: sin esa clave no se puede actualizar la app instalada.
  2. `movil/keystore.properties` (ignorado por Git) con la ruta y las contraseñas, que escribe el usuario. `build.gradle.kts` las lee para firmar `release`. Si el archivo no existe, `debug` debe seguir compilando en las otras computadoras.
  3. `versionCode = 1`, `versionName = "1.0.0"`, ícono y nombre "ProyecSales". Minificación desactivada. // Supuesto: evita fallas de serialización a pocos días de la entrega.
  4. `./gradlew testDebugUnitTest assembleRelease` y `apksigner verify --verbose` sobre el APK.
  5. Instalarlo en un celular físico, con datos móviles y sin la computadora: login, resumen y detalle contra Render.
  6. **El usuario** publica `ProyecSales-1.0.0.apk` en GitHub Releases (etiqueta `v1.0.0`). Si el repositorio es privado, también en una carpeta de Drive con enlace, y el docente necesita acceso al repositorio.
- **Criterios:** IT-02 terminado (URL públicas y APK instalable), RNF-07
- **Commit:** `TI-02.5: APK firmado de la versión 1.0.0`
- **PR:** "IT-02 (parte 2): Dirección pública y APK firmado" → **Sebastián**

### TI-00.7 – Pruebas del sistema y tiempos de respuesta
- **Responsable:** Francisco, con Sebastián para el celular · **Rama:** `feature/TI-00-pruebas-sistema` · **Requiere:** TI-02.5 · **Abre el PR**
- **Hacer:** `docs/PRUEBAS_SISTEMA.md`, sobre la **versión publicada** y el **APK firmado**:
  - **CP-01 a CP-15**, con entrada, resultado esperado, resultado obtenido, evaluación, responsable y fecha. Lo que no se probó queda "Pendiente".

    | Casos | Resultado esperado |
    |---|---|
    | CP-01, 02, 03 (caso 1) | ΣX 15, ΣY 5 000, ΣX² 55, ΣXY 15 800 · b 80, a 760, R² 0,9907 · 1 240 / 1 320 / 1 400, total 3 960 |
    | CP-04, 05 (caso 1) | Junio 558 / 434 / 248; totales 1 782 / 1 386 / 792 · 152 262,00 USD |
    | CP-06, 07 (caso 2) | b 14,342857, a 195,466667 (en pantalla 14,34 y 195,47), R² 0,9581 · 296 / 310 / 325 / 339, total 1 270 |
    | CP-08, 09 (caso 2) | X = 7: 118 / 89 / 59 / 30 · 15 210,50 USD |
    | CP-10 | Con a = 766 y b = 80: 1 246 / 1 326 / 1 406, total 3 978 (solo si se hizo HU-11) |
    | CP-11, 12 | Participación de 95 % y 2 períodos: el cálculo se bloquea con mensaje |
    | CP-13, 14 | 401 sin token · 403 con una empresa no asignada |
    | CP-15 | Modo avión: aviso, reintento y último dato consultado |

  - **Tiempos** (sección 13.4 de la guía): 20 peticiones a `/proyeccion`, `/presupuesto` y `/resumen` con el servidor despierto; promedio y máximo en ms frente a los 2 segundos de RNF-03. El primer acceso con el servidor dormido se anota aparte. Además, la carga del resumen en la app y la página de Resultados.
  - **Compatibilidad** (RNF-05): Chrome, Edge y Firefox; celular físico con su modelo y versión de Android; emulador con API 26. **Toques** hasta el resumen (RNF-08).
  - Un script de solo lectura, `scripts/medir-api.mjs`, que recibe la URL y las credenciales por variables de entorno.
  - Las fallas se avisan al dueño del archivo; no se corrigen en esta rama.
- **Commit:** `TI-00.7: pruebas del sistema y tiempos de respuesta`
- **PR:** "TI-00.7: Pruebas del sistema" → **Sebastián**

### TI-00.8 – Cierre del Sprint 3
- **Responsable:** Francisco · **Rama:** `feature/TI-00-cierre-sprint3` · **Requiere:** TI-00.7 para terminar; se puede empezar antes · **Abre el PR**
- **Hacer:** `docs/SPRINT3_EVIDENCIAS.md` con:
  - Criterios PA de cada ítem hecho, cómo se comprobó y su estado real. Lo no terminado se dice tal cual.
  - Definición de Hecho, PR con autor, revisor y quién integró, resultados de las pruebas de la web y de la app.
  - Registro por fechas sacado de `git log --format="%h %an %ad %s" --date=short`. **Sin inventar avances, reuniones ni fechas.**
  - Datos para el informe de cierre (sección 13 de la guía): puntos por sprint, atributos de calidad ISO/IEC 25010 con el resultado medido, y enlaces de la web, la API, el APK, el repositorio, el tablero y los manuales. La asistencia y la coevaluación las llena el grupo.
  - Supuestos para validar con el Product Owner, incluidos los pendientes del Sprint 2 (sección 5 de `docs/SPRINT2_EVIDENCIAS.md`).
  - Guion de 10 minutos: Justin muestra la web publicada, la API y R²; Francisco, el gráfico web y CP-10; Sebastián, la app en el celular: inicio de sesión, resumen, detalle y modo avión. Más un plan B: capturas o un video, por si falla internet.
  - Lista de capturas para el documento y secciones "Por completar" del manual técnico cerradas.
- **Commit:** `TI-00.8: evidencias, verificación y guion de la Review del Sprint 3`
- **PR:** "TI-00.8: Cierre del Sprint 3" → **Sebastián**

---

## PARTE E – Lo que hace el grupo fuera del código

1. **Lunes 04/01:** pedir al Ing. Machado una fecha para la **Sprint Review del Sprint 2, que sigue pendiente**, y para la del Sprint 3. El contacto con el Ing. Logroño es por medio de él. La rúbrica final da 10 % a la aceptación del Product Owner.
2. **Cada día:** Scrum diario por el chat (ayer, hoy, bloqueos) y mover las tarjetas de Trello. Capturas del tablero al iniciar y al terminar el sprint.
3. **Antes de empezar:** Sebastián, Android Studio actualizado y un celular Android con la depuración USB activada. Justin y Francisco también necesitan Android Studio para revisar los PR de la app; Justin, además, para firmar el APK.
4. **Viernes 08/01:** entrega final con el documento completo, el manual técnico, el manual de usuario, el informe de cierre y los enlaces.
