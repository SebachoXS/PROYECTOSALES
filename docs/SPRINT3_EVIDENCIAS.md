# Evidencias del Sprint 3 – ProyecSales, Grupo 2

**Estado: borrador al 01/01/2027.** El sprint sigue abierto. Este documento se cierra cuando terminen TI-02.5 (APK firmado) y TI-00.7 (pruebas del sistema). Lo que falta está marcado como **Pendiente** o **Por completar**.

**Objetivo del Sprint 3:** el gerente consulta el presupuesto desde su celular, con la web y la API publicadas en internet.

**Situación:** la web y la API están publicadas en https://proyecsales.onrender.com. La app está integrada en `main` con pruebas automáticas, pero no hay un APK firmado publicado ni pruebas registradas en un celular. Por eso **el objetivo todavía no se puede dar por cumplido**.

| Integrante | Rol | GitHub |
|---|---|---|
| Sebastián Pauta | Scrum Master | SebachoXS (commits como "Sebastian") |
| Justin Miranda | Desarrollador | MIRANDANDRES |
| Francisco Gálvez | Desarrollador | JosueGalvez12 |

**Fechas:** planificado del sábado 02/01/2027 al jueves 07/01/2027, con entrega final el viernes 08/01/2027. Según `git log`, el desarrollo empezó el 31/12/2026 (sección 5).

---

## 1. Criterios de aceptación

- **Cumplido:** implementado y comprobado en la aplicación.
- **Falta celular:** integrado en `main` y con pruebas automáticas, sin una comprobación en un celular registrada.
- **Pendiente:** no terminado o no probado.

### HU-09 – Gráfico de tendencia en la web

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-09.1, PA-09.2, PA-09.3 | En Edge, a 1300 y 360 px: casos 1 y 2, proyección negativa y 24 históricos con horizonte 12. Puntos, recta y proyección diferenciada; eje Y con la unidad y eje X con el tipo de período; las marcas no se superponen. `tests/ejeX.test.ts` | Cumplido |

El gráfico existía antes del sprint. En TI-09.1 se agregaron los títulos de los ejes, las etiquetas de los períodos y la adaptación a pantallas angostas.

### HU-10 – Indicador R² con advertencia

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-10.1, PA-10.2, PA-10.3 | En Resultados y Resumen: 0,9907 (alta), 0,9581 (alta), 0,7412 (media), 0,5814 (baja, con advertencia y enlace a Históricos) y "No aplica" si todas las ventas son iguales. Los cálculos anteriores muestran su propio R². `tests/calculo/ajuste.test.ts` | Cumplido |
| PA-10.1 en la API | `r2: "0.9907"` y `confiabilidad: "ALTA"` en el caso 1. `tests/serializar.test.ts` | Cumplido |

### HU-11 – Coeficientes manuales (reserva)

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-11.1, PA-11.2, PA-11.3 | En el navegador: crear, editar y duplicar con a y b; errores del formulario; CP-10 (1 246 / 1 326 / 1 406, total 3 978 y 152 958,00 USD); volver a calculados da 152 262,00 USD; la web indica siempre qué coeficientes usa. `tests/calculo/coeficientesManuales.test.ts` | Cumplido en la rama; **falta integrar el PR #29** |

### App móvil

| Historia | Criterios | Evidencia disponible | Estado |
|---|---|---|---|
| HU-18 Inicio de sesión | PA-18.1 a PA-18.3 y PA-16.3 | `RepositorioTest`: 16 pruebas de sesión, errores y copia local | Falta celular |
| HU-19 Empresa, escenario y resumen | PA-19.1 a PA-19.3 | `InicioViewModelTest` (5) y `ResumenViewModelTest` (3) | Falta celular y contar los toques |
| HU-20 Detalle por línea y período | PA-20.1 a PA-20.3 | `DetalleViewModelTest` (6) | Falta celular |
| HU-21 Gráfico (reserva) | PA-21.1 a PA-21.3 | `EscalaTest` (10) y `GraficoViewModelTest` (3) | Falta celular |
| HU-22 Errores y falta de conexión | PA-22.1 a PA-22.3 (CP-15) | `RepositorioTest` | Falta celular |

**Por completar (Sebastián):** si ya se comprobó algo en un emulador o celular, anotar el dispositivo, la fecha y el resultado.

### IT-02 – Despliegue y APK

| Parte | Evidencia | Estado |
|---|---|---|
| Web y API publicadas | `/login`, `/api/v1/docs` y `/api/v1/openapi.json` responden 200 (01/01/2027) | Cumplido |
| APK firmado e instalable | La configuración de firma está en `feature/IT-02-apk` (`5e7a1fa`), sin PR. No hay ninguna versión en GitHub Releases | Pendiente |

### Casos de prueba CP-01 a CP-15

CP-01 a CP-14 cumplen en el entorno local. En la versión publicada solo está probado CP-13. CP-15 está pendiente. El detalle, los tiempos y la compatibilidad están en `docs/PRUEBAS_SISTEMA.md` (TI-00.7).

---

## 2. Definición de Hecho

- [x] Cálculos con decimal.js y una sola fuente (`calcularPresupuesto`) para la web y la API.
- [x] Pruebas de la web y la API: 203 en verde sobre `f918635` (`main` más HU-11); `typecheck`, `lint` y `build` sin errores.
- [x] Pruebas de la app: 74 pruebas, todas en verde (`f918635`)
- [x] Web y API publicadas.
- [ ] HU-11 integrada en `main` (PR #29).
- [ ] APK firmado, publicado e instalado en un celular (TI-02.5).
- [ ] Pruebas del sistema completas sobre la versión publicada y el APK (TI-00.7).
- [ ] Manual de usuario y manual técnico en `main`: están en sus ramas, sin PR abierto.
- [ ] Revisión de cada PR registrada en GitHub (sección 3).
- [ ] Tablero de Trello con todas las tarjetas en Terminado (fuera del código).

---

## 3. Pull Requests

Datos de GitHub al 01/01/2027, en hora local. El plan asigna a Sebastián la revisión y la integración de todos los PR.

| PR | Rama | Contiene | Abrió | Integró |
|---|---|---|---|---|
| #14 | `feature/TI-00-base-sprint3` | TI-00.4, seguridad y bitácora | Sebastián | Sebastián, 31/12 14:14 |
| #15 | `feature/HU-18-login-app` | TI-18.1 y TI-18.2 | Sebastián | Sebastián, 31/12 15:15 |
| #16 | `feature/HU-19-resumen-app` | TI-19.1 | Sebastián | Sebastián, 31/12 15:27 |
| #17 | `feature/HU-20-detalle-app` | TI-20.1 | Sebastián | Sebastián, 31/12 15:34 |
| #18 | `feature/HU-22-sin-conexion` | TI-22.1 | Sebastián | Sebastián, 31/12 15:45 |
| #20 | `feature/IT-02-despliegue` | TI-02.3 | Justin | Justin, 31/12 22:23 |
| #19 | `feature/HU-10-r2` | TI-10.1 | Justin | Justin, 31/12 22:24 |
| #21 | `feature/HU-09-grafico` | TI-09.1 (de Francisco) | Sebastián | Sebastián, 01/01 00:05 |
| #22 | `fix/api-interpretacion` | Interpretación de la API en español | Sebastián | Sebastián, 01/01 00:06 |
| #23 | `feature/HU-10-r2` | TI-10.2 (de Francisco) | Sebastián | Sebastián, 01/01 10:58 |
| #24 | `feature/HU-10-r2` | TI-10.3 | Justin | Sebastián, 01/01 13:46 |
| #25 | `feature/IT-02-apk` | TI-02.4 | Justin | Justin, 01/01 13:50 |
| #26 | `feature/HU-21-grafico-app` | TI-21.1 | Sebastián | Sebastián, 01/01 14:46 |
| #27 | `feature/IT-02-apk` | TI-02.4 | Sebastián | Sebastián, 01/01 14:50 |
| #28 | `feature/UI-03-app-movil` | UI-03 | Sebastián | Sebastián, 01/01 15:20 |
| #29 | `feature/HU-11-coeficientes` | TI-11.1 y TI-11.2 | Francisco | **Abierto** |

Observaciones para la retrospectiva:

- **Ningún PR tiene una revisión registrada en GitHub.** Si se revisaron por otro medio, no quedó constancia.
- Justin integró tres PR propios (#19, #20 y #25), aunque el plan reserva la integración a Sebastián.
- HU-10 entró en tres PR (#19, #23 y #24); el plan preveía uno solo al terminar TI-10.3.
- Ramas subidas sin PR: `feature/IT-02-apk` (firma), `feature/TI-00-manual-tecnico`, `feature/TI-00-manual-usuario` y el último cambio de `feature/UI-03-app-movil`.

---

## 4. Supuestos para validar con el Product Owner

**De este sprint**

1. R² no se informa con coeficientes manuales, porque mide la recta calculada.
2. Al volver a coeficientes calculados no se conservan los valores de a y b escritos.
3. El valor absoluto máximo de a y b es 1 000 000 000, con hasta 4 decimales.
4. R² no se guarda en la base: se calcula con los históricos de cada cálculo.
5. La app acepta los tres roles y es solo de consulta para todos.

**Pendientes del Sprint 2** (`docs/SPRINT2_EVIDENCIAS.md`, sección 5)

6. a y b se muestran con 2 decimales, aunque se calcula con el valor exacto.
7. Con n par, el método de pares e impares usa X de 2 en 2, sin cero.
8. Los identificadores son texto.
9. El gerente no entra a la web; consulta por la app.
10. El analista que crea una empresa queda asignado a ella.
11. El precio de una línea con subcategorías no se usa.
12. Un período con proyección negativa no se distribuye, no se valora y no entra en los totales.

---

## 5. Registro por fechas

De `git log --format="%h %an %ad %s" --date=short`, sin los merges.

| Fecha | Commit | Autor | Tarea |
|---|---|---|---|
| 31/12 | `f3c588d` | Sebastian | Correcciones previas al Sprint 3 |
| 31/12 | `f88225a` | Sebastian | TI-00.4: base y guía de ejecución |
| 31/12 | `31148a6` | Sebastian | Seguridad: gerente fuera de la web, permisos y login |
| 31/12 | `5084266` | Sebastian | Sebastián revisa e integra todos los PR |
| 31/12 | `be15dcd` | Sebastian | Bitácora: quién hizo cada cambio |
| 31/12 | `e993e17` | JosueGalvez12 | TI-09.1: ejes con período y unidad en el gráfico |
| 31/12 | `5f2ab1c` | Sebastian | API: interpretación en español |
| 31/12 | `7cb74f7`, `a90f2e6` | Sebastian | TI-18.1 y TI-18.2: proyecto Android e inicio de sesión |
| 31/12 | `a1f8d4d` | Sebastian | TI-19.1: empresa, escenario y resumen en la app |
| 31/12 | `568c5d6` | Sebastian | TI-20.1: detalle en la app |
| 31/12 | `1e6475c` | Sebastian | TI-22.1: sin conexión, reintento y último dato |
| 31/12 | `b947ba0` | MIRANDANDRES | TI-10.1: R² con clasificación |
| 31/12 | `87016df` | MIRANDANDRES | TI-02.3: configuración de despliegue |
| 01/01 | `9b07dd9` | JosueGalvez12 | TI-10.2: R² con advertencia en la web |
| 01/01 | `eecefa6` | MIRANDANDRES | TI-10.3: R², etiquetas e históricos en la API |
| 01/01 | `c1af79a`, `bae4174` | MIRANDANDRES | TI-02.4: dirección pública |
| 01/01 | `c0336a6`, `ebc5b4e` | Sebastian | TI-21.1: gráfico en la app |
| 01/01 | `9a6ff81` | Sebastian | HU-18: pantallas nuevas al volver a iniciar sesión |
| 01/01 | `2c4612e` | Sebastian | UI-03: interfaz de la app |
| 01/01 | `f40b79a`, `f918635` | JosueGalvez12 | TI-11.1 y TI-11.2: coeficientes manuales (PR #29, sin integrar) |

**Por completar:** los commits posteriores al 01/01/2027.

---

## 6. Datos para el informe de cierre

### Puntos por sprint

| Sprint | Comprometidos | Terminados |
|---|---|---|
| 1 | Por completar (no consta en el repositorio) | Por completar |
| 2 | 31 | 31 (`docs/SPRINT2_EVIDENCIAS.md`) |
| 3 | 18, más 4 de reserva | Por completar al cierre: falta terminar IT-02 y comprobar la app |

### Atributos de calidad (ISO/IEC 25010)

| Atributo | Resultado medido al 01/01/2027 |
|---|---|
| Adecuación funcional | CP-01 a CP-14 cumplen en local; CP-15 pendiente |
| Eficiencia de desempeño | API en local: máximo 29 ms en 60 peticiones. Publicada, con sesión: pendiente |
| Compatibilidad | Chrome 159 y Edge 159 cumplen; Firefox y celular pendientes |
| Usabilidad | Máximo de 3 toques hasta el resumen: pendiente de contar. Hallazgo abierto: Resultados se desborda a 360 px |
| Fiabilidad | Modo sin conexión con pruebas automáticas; comprobación en celular pendiente |
| Seguridad | 401 sin token o con token inválido (local y publicado); 403 con una empresa no asignada (local) |
| Mantenibilidad | 203 pruebas de la web y la API; 74 pruebas de la app; `lint` y `typecheck` sin errores |
| Portabilidad | Web publicada en Render; APK instalable pendiente |

### Enlaces

| Recurso | Enlace |
|---|---|
| Web | https://proyecsales.onrender.com |
| API (documentación) | https://proyecsales.onrender.com/api/v1/docs |
| Repositorio | https://github.com/SebachoXS/PROYECTOSALES |
| APK | Pendiente (TI-02.5) |
| Manual de usuario | En `feature/TI-00-manual-usuario`; enlace final al integrarlo |
| Manual técnico | En `feature/TI-00-manual-tecnico`; enlace final al integrarlo |
| Tablero de Trello | Por completar |

La asistencia y la coevaluación las llena el grupo.

---

## 7. Guion de la Sprint Review (10 minutos)

**Fecha:** por definir. Tampoco consta la fecha de la Review del Sprint 2.

**Antes de empezar:** abrir la web publicada unos minutos antes, porque el servidor gratuito puede tardar cerca de un minuto en despertar. Tener el celular cargado, con la app instalada y la sesión iniciada una vez.

| Minuto | Quién | Qué muestra |
|---|---|---|
| 0–1 | Sebastián | Objetivo del sprint y qué se terminó |
| 1–3 | Justin | Web publicada; `/api/v1/docs`; 401 sin token; R² del caso 1 (0,9907, alta) |
| 3–5 | Francisco | Gráfico del caso 1; duplicar el escenario, escribir a = 766 y b = 80 (CP-10: total 3 978 y 152 958,00 USD) y volver a calculados (152 262,00 USD) |
| 5–9 | Sebastián | App en el celular: inicio de sesión, resumen, detalle por línea y modo avión con el último dato (CP-15) |
| 9–10 | Sebastián | Supuestos para el Product Owner (sección 4) y cierre |

**Plan B, si falla internet:** la web en local (`docker compose up -d` y `npm run dev`) y las capturas de la sección 8. Conviene grabar antes un video corto de la app.

---

## 8. Capturas para el documento

1. Resultados del caso 1: gráfico con los títulos de los ejes.
2. Resultados del caso 1: R² 0,9907 con "Confiabilidad alta".
3. Escenario con R² bajo y su advertencia.
4. Formulario con "Ingresar a y b", y Resultados de CP-10.
5. Web publicada, con la dirección visible.
6. `/api/v1/docs` publicado y respuesta 401 sin token.
7. App: inicio de sesión, inicio, resumen, detalle y gráfico.
8. App en modo avión con el aviso y el último dato (CP-15).
9. Resultado de `npm test` y de las pruebas de la app.
10. Tablero de Trello al iniciar y al terminar el sprint.

---

## 9. Qué falta para cerrar el sprint

| Pendiente | Responsable |
|---|---|
| Revisar e integrar el PR #29 (HU-11) | Sebastián |
| Abrir el PR del último cambio de `feature/UI-03-app-movil` e integrarlo **antes** de generar el APK | Sebastián |
| APK firmado y publicado en GitHub Releases (TI-02.5) | Justin |
| Abrir los PR de los dos manuales. En el manual técnico, agregar HU-11 si falta | Justin |
| Completar TI-00.7 en la versión publicada y en el celular | Francisco, con Sebastián |
| Pedir la fecha de las Sprint Review | Grupo |
