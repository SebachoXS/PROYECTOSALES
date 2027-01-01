# Pruebas del sistema – ProyecSales, Grupo 2

**Estado: parcial.** La web y la API están probadas en local. Falta repetir los casos en la versión publicada, con sesión iniciada, y todo lo que necesita el APK firmado, que aún no está publicado (TI-02.5). Lo que no se probó dice **Pendiente**.

| | Entorno A: publicado | Entorno B: local |
|---|---|---|
| Dirección | https://proyecsales.onrender.com | `http://localhost:3987`, compilado con `npm run build` |
| Versión | `main` publicada, sin HU-11 | `f918635`: `main` (`0ac49db`) más HU-11 (PR #29, sin integrar) |
| Datos | No se leyeron ni se modificaron | Base temporal con el seed y tres escenarios para CP-10, CP-11 y CP-12 |
| Qué se probó | Lo que no necesita iniciar sesión | CP-01 a CP-14, tiempos y navegadores |

**Fecha:** 01/01/2027. **Responsable:** Francisco Gálvez, con comprobaciones automatizadas: un script que maneja el navegador y consulta la API.

---

## 1. Casos de prueba CP-01 a CP-15

La columna "Evaluación" corresponde al entorno B. En la versión publicada solo está probado CP-13 (sección 2).

| Caso | Entrada | Resultado esperado | Resultado obtenido | Evaluación |
|---|---|---|---|---|
| CP-01 Sumatorias | Caso 1: 850, 920, 980, 1 080, 1 170 | ΣX 15, ΣY 5 000, ΣX² 55, ΣXY 15 800 | Los mismos valores en Resultados | Cumple |
| CP-02 Coeficientes y R² | Caso 1 | b 80, a 760, R² 0,9907 | `Y = 760 + 80X`, R² 0,9907 (web y API) | Cumple |
| CP-03 Proyección | Caso 1, horizonte 3 | 1 240 / 1 320 / 1 400, total 3 960 | Igual (web y API) | Cumple |
| CP-04 Distribución | Caso 1: 45 %, 35 %, 20 % | Junio 558 / 434 / 248; totales 1 782 / 1 386 / 792 | Igual en Resultados | Cumple |
| CP-05 Ventas brutas | Caso 1: 38,00, 45,00 y 28,00 USD | 152 262,00 USD | 152 262,00 USD | Cumple |
| CP-06 Coeficientes y R² | Caso 2: 210, 230, 228, 255, 270, 281 | b 14,342857, a 195,466667 (en pantalla 14,34 y 195,47), R² 0,9581 | Guardado: 14,342857 y 195,466667; en pantalla 14,34 y 195,47; R² 0,9581 | Cumple |
| CP-07 Proyección | Caso 2, horizonte 4 | 296 / 310 / 325 / 339, total 1 270 | Igual (web); total 1 270 también en la API | Cumple |
| CP-08 Distribución | Caso 2, X = 7 | 118 / 89 / 59 / 30 | Igual (web y API) | Cumple |
| CP-09 Ventas brutas | Caso 2 | 15 210,50 USD | 15 210,50 USD (web y API) | Cumple |
| CP-10 Coeficientes manuales | Caso 1 con a = 766 y b = 80 | 1 246 / 1 326 / 1 406, total 3 978 | Igual; ventas 152 958,00 USD | Cumple (requiere el PR #29) |
| CP-11 Participación incompleta | Caso 1 con 45 %, 35 % y 15 % (95 %) | El cálculo se bloquea con mensaje | "La participación suma 95 %; debe sumar 100 %."; API 422 `CALCULO_BLOQUEADO` | Cumple |
| CP-12 Pocos períodos | 2 períodos históricos | El cálculo se bloquea con mensaje | "Se necesitan al menos 5 períodos históricos; hay 2."; API 422 `CALCULO_BLOQUEADO` | Cumple |
| CP-13 Sin token | `GET /api/v1/empresas` sin cabecera | 401 | 401 `NO_AUTENTICADO`, "Token requerido" | Cumple (también en el publicado) |
| CP-14 Empresa no asignada | Gerente consulta Empresa Trimestral | 403 | 403 `SIN_ACCESO`, "No tiene acceso a esta empresa" | Cumple |
| CP-15 Modo avión | App instalada, modo avión y actualizar | Aviso, reintento y último dato consultado | — | **Pendiente**: APK y celular |

---

## 2. Versión publicada

| Comprobación, sin iniciar sesión | Resultado |
|---|---|
| `/login` | 200 |
| `/empresas` sin sesión | 307 hacia `https://proyecsales.onrender.com/login` |
| `/api/v1/docs` y `/api/v1/openapi.json` | 200 |
| `/empresas`, `/proyeccion`, `/presupuesto` y `/resumen` de la API sin token | 401 "Token requerido" en los cuatro |
| API con un token inválido | 401 "Token inválido" |

**Pendiente:** CP-01 a CP-12 y CP-14 con sesión iniciada. Hacen falta las credenciales de la versión publicada. CP-10 necesita además que el PR #29 esté integrado y desplegado.

---

## 3. Tiempos de respuesta (RNF-03: menos de 2 segundos)

### API con datos, entorno local

20 peticiones seguidas por endpoint con `scripts/medir-api.mjs`:

| Endpoint | Promedio (ms) | Máximo (ms) | Menos de 2 000 ms |
|---|---|---|---|
| `/proyeccion` | 22 | 29 | Sí |
| `/presupuesto` | 19 | 24 | Sí |
| `/resumen` | 23 | 26 | Sí |

Son tiempos sin red y en una computadora de desarrollo: **no demuestran RNF-03 en la versión publicada.**

### Versión publicada, servidor despierto

20 peticiones por ruta, desde una conexión doméstica. Ninguna de estas rutas calcula un presupuesto:

| Ruta | Promedio (ms) | Máximo (ms) |
|---|---|---|
| `/login` | 303 | 595 |
| `/api/v1/openapi.json` | 228 | 268 |
| `/api/v1/empresas` sin token (401) | 268 | 551 |

### Carga de páginas, entorno local

5 cargas por página, hasta el evento `load`:

| Página | Chrome: promedio / máximo (ms) | Edge: promedio / máximo (ms) |
|---|---|---|
| Resultados | 133 / 185 | 309 / 332 |
| Resumen | 103 / 119 | 146 / 235 |

### Pendiente

| Medición | Qué falta |
|---|---|
| `/proyeccion`, `/presupuesto` y `/resumen` publicados | Credenciales; comando en la sección 6 |
| Primer acceso con el servidor dormido | Medirlo tras un tiempo sin uso; se anota aparte |
| Resultados en la versión publicada | Credenciales |
| Carga del resumen en la app | APK y celular |

---

## 4. Compatibilidad (RNF-05) y toques (RNF-08)

| Plataforma | Resultado | Estado |
|---|---|---|
| Chrome 159 (Windows 11) | Inicio de sesión con el formulario, CP-01 a CP-12 en pantalla | Cumple |
| Edge 159 (Windows 11) | Inicio de sesión con el formulario, CP-01 a CP-12 en pantalla | Cumple |
| Firefox | No estaba instalado en la computadora de pruebas | **Pendiente** |
| Celular físico (anotar modelo y versión de Android) | — | **Pendiente** |
| Emulador con API 26 | — | **Pendiente** |
| Toques hasta el resumen: empresa (1) y escenario (2), máximo 3 | — | **Pendiente**: contarlos en el celular |

Chrome y Edge se ejecutaron sin ventana visible (modo *headless*).

---

## 5. Pruebas automáticas

| Conjunto | Resultado |
|---|---|
| Web y API (`npm test`) | 203 pruebas en 26 archivos, todas en verde (`f918635`) |
| `npm run typecheck`, `npm run lint` y `npm run build` | Sin errores |
| App (`testDebugUnitTest`) | 74 pruebas, todas en verde (`f918635`) |
| App (`assembleDebug`) | Compila el APK de depuración; no es el APK firmado de la entrega |

---

## 6. Cómo completar lo pendiente

**Tiempos en la versión publicada.** El script solo lee datos. En PowerShell, sin guardar la contraseña en ningún archivo:

```powershell
$env:API_URL = "https://proyecsales.onrender.com"
$env:API_CORREO = "<correo de un usuario con acceso al caso 1>"
$env:API_CLAVE = "<contraseña>"
node scripts/medir-api.mjs
```

Imprime la tabla lista para copiar en la sección 3 y termina con error si alguna respuesta tarda 2 segundos o más.

**En el celular, con el APK firmado:**

1. Anotar el modelo y la versión de Android.
2. Ingresar con datos móviles y contar los toques hasta el resumen.
3. Comparar el resumen y el detalle del caso 1 con CP-03, CP-04 y CP-05.
4. Cronometrar la carga del resumen.
5. CP-15: abrir el resumen, activar el modo avión y actualizar. Deben verse el aviso, la fecha del último dato y el botón Reintentar.

---

## 7. Hallazgos

| Hallazgo | Responsable | Estado |
|---|---|---|
| A 360 px de ancho, la página Resultados se desborda hacia el costado por la barra de navegación móvil y algunas tarjetas. El gráfico sí se adapta. Observado el 31/12/2026 | Por asignar | Abierto |

No se encontraron fallas de cálculo ni de acceso.
