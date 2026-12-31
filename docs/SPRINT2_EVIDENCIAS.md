# Evidencias del Sprint 2 – ProyecSales, Grupo 2

**Objetivo del Sprint 2:** el presupuesto completo (con subcategorías) se consulta de forma segura por API. Son 7 historias y 31 puntos.

**Resultado:** objetivo cumplido. Las 7 historias (HU-01, HU-12, HU-13, HU-14, HU-16, HU-17 y HU-23) están en `main` desde el 30/12/2026 (commit `a82aa02`). Con el seed, la API devuelve para el caso 1 `Y = 760 + 80X`, ventas brutas de 152 262,00 USD, precio promedio 38,45, crecimiento 12,90 % y línea líder Damas; para el caso 3, 154 026,00 USD con las subcategorías de Damas.

**Fechas:** el sprint se planificó del lunes 28/12/2026 al viernes 01/01/2027. Se replanificó a esas fechas por las vacaciones. El desarrollo se completó el 30/12/2026, según `git log` (sección 7). La Sprint Review todavía no tiene fecha.

| Integrante | Rol | GitHub |
|---|---|---|
| Sebastián Pauta | Scrum Master | SebachoXS (commits como "Sebastian") |
| Justin Miranda | Desarrollador | MIRANDANDRES |
| Francisco Gálvez | Desarrollador | JosueGalvez12 |

**Cómo se verificó:** el 30/12/2026 se clonó `main` (`a82aa02`) desde GitHub en una carpeta limpia y se siguió el README (sección 9). Sobre esa instalación, con los datos del seed, se probaron la API con un script (24 de 24 comprobaciones correctas) y las pantallas con sesiones de cada rol.

---

## 1. Criterios de aceptación

**Cumplido** = implementado, con pruebas automáticas cuando aplica, y comprobado sobre la instalación limpia con el seed.

### HU-01 – Usuarios, roles y empresas asignadas

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-01.1 Gestión de usuarios | `/usuarios` como administrador lista los 3 usuarios del seed con su rol y empresas. Validaciones en `tests/usuario.test.ts` (10 pruebas). El alta y la edición desde la pantalla no se repitieron en esta verificación. | Cumplido (alta y edición: según pruebas de validación) |
| PA-01.2 Cada rol ve solo sus empresas | API `/empresas`: el administrador ve las 2 empresas; el gerente solo Calzados Andinos. En la web, un usuario sin la empresa asignada queda bloqueado en las 9 páginas de sus escenarios, también con la URL directa. `tests/acceso.test.ts` | Cumplido |
| PA-01.3 Contraseña con hash | bcryptjs (costo 10). El login nunca devuelve la contraseña ni el hash. `tests/acceso.test.ts` | Cumplido |

### HU-12 – Distribuir unidades por línea

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-12.1 Unidades por línea y período | Caso 1: Damas / Caballeros / Niños = 558 / 434 / 248, 594 / 462 / 264 y 630 / 490 / 280; totales 1 782 / 1 386 / 792. Pantalla Resultados y API `/presupuesto`. `tests/calculo/distribucion.test.ts` | Cumplido |
| PA-12.2 Remanente en la última línea | La última línea recibe el remanente; si es negativo, el cálculo se bloquea con el motivo. `tests/calculo/distribucion.test.ts` | Cumplido |
| PA-12.3 Control "Suma de líneas = total proyectado" | Etiqueta "Cuadra" en Resultados y `cuadra: true` en la API (3 960 = 3 960) | Cumplido |

### HU-13 – Calcular ventas brutas

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-13.1 Caso 1 | Ventas por línea 67 716,00 / 62 370,00 / 22 176,00; total **152 262,00**. Pantalla y API. `tests/calculo/ventasBrutas.test.ts` | Cumplido |
| PA-13.2 Caso 2 | Por período 3 539,50 / 3 712,25 / 3 893,00 / 4 065,75; total **15 210,50**. Pantalla y API | Cumplido |
| PA-13.3 Control "Ventas por líneas = ventas por períodos" | Cada lado se suma por separado; cuadra en los casos 1, 2 y 3 | Cumplido |

### HU-14 – Resumen del presupuesto

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-14.1 Pantalla de resumen | `/escenarios/[id]/resumen`: ventas y unidades totales, precio promedio, crecimiento, línea líder, ecuación y estado de cada control | Cumplido |
| PA-14.2 Indicadores | Caso 1: 38,45 · 12,90 % · Damas. Caso 2: 11,98 · 14,87 % · A (6 350,00). Caso 3: 38,90 · 12,93 % · Damas. `tests/calculo/resumen.test.ts` | Cumplido |
| PA-14.3 Casos límite | h = 1: crecimiento "No aplica"; unidades 0: precio "No aplica"; empate de líder: gana la de menor orden. `tests/calculo/resumen.test.ts` | Cumplido |

### HU-16 – Autenticación por token

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-16.1 Login | `POST /api/v1/auth/login` → 200, `tipo: "Bearer"`, `expiraEn: 28800`. Clave incorrecta y correo inexistente → 401 con el mismo mensaje. `tests/token.test.ts` | Cumplido |
| PA-16.2 Token obligatorio y válido (CP-13) | Sin token → 401 "Token requerido"; token alterado → 401 "Token inválido"; esquema distinto de Bearer → 401; token vencido → 401 `TOKEN_EXPIRADO`. `tests/autenticar.test.ts` | Cumplido |
| PA-16.3 Acceso por empresa (CP-14) | API: gerente → empresa no asignada: 403 `SIN_ACCESO`. Web: sin sesión → `/login`; analista en `/usuarios` → rechazado; el gerente no entra a la web (mensaje de C.4, `app/login/actions.ts`) | Cumplido |

### HU-17 – Endpoints de consulta documentados

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-17.1 Empresas y escenarios | `GET /empresas` y `GET /empresas/{id}/escenarios`, filtrados por rol | Cumplido |
| PA-17.2 Proyección y presupuesto | Caso 1: `Y = 760 + 80X`, a = "760.00", b = "80.00", 1 240 / 1 320 / 1 400 (3 960); presupuesto con líneas, totales y controles | Cumplido |
| PA-17.3 Resumen y documentación OpenAPI | `GET /resumen` con los valores del caso 1; `/api/v1/docs` (Swagger) y `/api/v1/openapi.json`. `tests/openapi.test.ts` | Cumplido |
| RNF-03 Menos de 2 segundos | Proyección, presupuesto y resumen del caso 3: peor tiempo de 3 llamadas ≈ 0,02 s | Cumplido |

### HU-23 – Subcategorías

| Criterio | Cómo se comprobó | Estado |
|---|---|---|
| PA-23.1 Registro de subcategorías | `/escenarios/[id]/lineas/[lineaId]`: Botas, Casual y Sandalias de Damas (caso 3 del seed) | Cumplido |
| PA-23.2 Reparto y ventas por subcategoría | Botas / Casual / Sandalias = 167 / 279 / 112 (X = 6); totales 534 / 891 / 357; Damas 69 480,00; total **154 026,00**. API `/presupuesto` y pantalla. `tests/calculo/subcategorias.test.ts` | Cumplido |
| PA-23.3 Control y bloqueo | "Subcategorías de Damas = unidades de la línea" cuadra. Si no suman 100 %: "Las subcategorías de «Damas» suman 95 % y deben sumar exactamente 100 %.", un motivo por línea, todos a la vez | Cumplido |

### Casos de prueba

| Caso | Resultado | Estado |
|---|---|---|
| CP-11 Participación ≠ 100 % | 422 `CALCULO_BLOQUEADO` con el motivo "La participación suma 99,99 %; debe sumar 100 %." | Cumplido |
| CP-12 Menos de 5 períodos | 422 con "Se necesitan al menos 5 períodos históricos; hay 4." (junto con CP-11, los dos a la vez) | Cumplido |
| CP-13 Sin token | 401 `NO_AUTENTICADO` "Token requerido" | Cumplido |
| CP-14 Empresa no asignada | 403 `SIN_ACCESO` "No tiene acceso a esta empresa" (gerente con Empresa Trimestral) | Cumplido |
| CP-04 Distribución del caso 1 | Junio: Damas / Caballeros / Niños = 558 / 434 / 248; totales 1 782 / 1 386 / 792 (API y pantalla, 30/12) | Cumplido |
| CP-05 Ventas brutas del caso 1 | Total 152 262,00 USD (API y pantalla, 30/12) | Cumplido |
| CP-08 Distribución del caso 2 | X = 7: A / B / C / D = 118 / 89 / 59 / 30 (suman 296; dan las ventas de 3 539,50 verificadas el 30/12) | Cumplido |
| CP-09 Ventas brutas del caso 2 | Total 15 210,50 USD (API y pantalla, 30/12) | Cumplido |

Los valores esperados de CP-04, CP-05, CP-08 y CP-09 salen de la tabla de TI-00.7 en `SPRINT3_EJECUCION.md`; los obtenidos, de la verificación del 30/12.

---

## 2. Definición de Hecho

- [x] Código en TypeScript según la PARTE B (Next.js 15, Prisma 6 con PostgreSQL, Server Actions y Route Handlers).
- [x] Cálculos con decimal.js y `ROUND_HALF_UP`, sin `Math.round` ni `Number.prototype.toFixed`; una sola fuente de cálculo (`calcularPresupuesto`) para la web y la API.
- [x] Contraseñas con bcryptjs y tokens con jose (HS256); nunca se devuelven contraseñas ni hashes.
- [x] `npm test`: 158 pruebas en 20 archivos, todas en verde (sección 4).
- [x] `npm run typecheck` sin errores, `npm run lint` sin avisos y `npm run build` compila.
- [x] Casos 1, 2 y 3 del seed comprobados en pantalla y por API.
- [x] README con instalación probada desde cero (sección 9).
- [x] Un commit por tarea con el formato `TI-XX.X: descripción` (excepciones en la sección 6).
- [ ] Cada historia integrada mediante un PR propio, aprobado por el revisor del plan (ver sección 3).
- [ ] Tablero de Trello con todas las tarjetas en Terminado (se hace fuera del código).

---

## 3. Pull Requests

Datos sacados de los commits de integración de `main`. Quién aprobó cada PR se ve en GitHub y no queda en `git log`: **completar la columna "Aprobado por"** desde la pestaña de cada PR.

| PR | Rama | Contiene | Commits de | Integró | Revisor del plan | Aprobado por |
|---|---|---|---|---|---|---|
| #4 | `feature/TI-00-base-sprint2` | TI-00.2 (y el Sprint 1) | Sebastián | Francisco, 29/12 10:15 | Francisco | |
| #5 | `feature/TI-01.4-usuarios` | TI-01.4 | Francisco | Francisco, 29/12 10:25 | Sebastián | |
| #7 | `feature/HU-17-endpoints` | TI-17.1 | Justin | Justin, 30/12 10:40 | Sebastián | |
| #8 | `feature/HU-16-autenticacion` | TI-16.1 | Justin | Justin, 30/12 10:40 | Francisco | |
| #9 | `feature/HU-01-usuarios` | TI-01.5 (cierra HU-01) | Francisco | Francisco, 30/12 17:37 | Sebastián | |
| #10 | `feature/HU-16-autenticacion` | TI-16.2, TI-16.3 (cierra HU-16) | Justin | Justin, 30/12 20:32 | Francisco | |
| #11 | `feature/HU-17-endpoints` | TI-17.2 (cierra HU-17) **y además HU-12, HU-13 y HU-14** | Justin, Francisco, Sebastián | Justin, 30/12 20:38 | Sebastián | |
| #12 | `feature/UI-02-interfaz` | **HU-23** (TI-23.1, TI-23.2), complemento de acceso, 2 decimales e interfaz | Sebastián, Francisco | Sebastián, 30/12 22:00 | Justin (HU-23) / Francisco (UI) | |

Observaciones para la retrospectiva:
- **HU-12, HU-13 y HU-14 no tuvieron PR propio.** Entraron en el PR #11 porque TI-17.2 las necesitaba. **HU-23** entró en el PR #12 porque la rama de interfaz salía de la de HU-23.
- **Varios PR los integró su propio autor** (#5, #7, #8, #9, #10, #11 y #12). El plan pide que el revisor pruebe y apruebe antes de integrar.
- **TI-17.1 y TI-16.1 se integraron antes de cerrar sus historias** (#7 y #8). El plan abría el PR de HU-17 en TI-17.2 y el de HU-16 en TI-16.3.
- **TI-01.4 usó la rama `feature/TI-01.4-usuarios`** en lugar de `feature/HU-01-usuarios`.
- No hay PR #6 integrado en `main`.

---

## 4. Resultado de `npm test`

Instalación limpia de `main` (`a82aa02`), 30/12/2026: **158 pruebas en 20 archivos, todas en verde** (1,4 s).

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `tests/calculo/minimosCuadrados.test.ts` | 15 | Sumatorias, a y b, ecuación con 2 decimales, pares e impares |
| `tests/calculo/proyeccion.test.ts` | 7 | Proyección de los casos 1 y 2, negativos, horizonte y HALF_UP |
| `tests/calculo/etiquetas.test.ts` | 3 | Meses proyectados como en el Excel |
| `tests/calculo/registro.test.ts` | 9 | Cálculo guardado, CP-11 y CP-12 a la vez |
| `tests/calculo/distribucion.test.ts` | 15 | Reparto con remanente, casos 1 y 2, remanente negativo (HU-12) |
| `tests/calculo/ventasBrutas.test.ts` | 7 | Ventas celda por celda de los casos 1 y 2 (HU-13) |
| `tests/calculo/resumen.test.ts` | 15 | Indicadores de los casos 1 y 2, h = 1, unidades 0, empate (HU-14) |
| `tests/calculo/subcategorias.test.ts` | 11 | Caso 3, dos líneas incompletas a la vez, remanente negativo (HU-23) |
| `tests/acceso.test.ts` | 6 | Acceso por rol y empresas, hash de contraseña (HU-01) |
| `tests/usuario.test.ts` | 10 | Validación de usuarios (HU-01) |
| `tests/token.test.ts` | 5 | Firma, vencido, alterado, otra clave, secreto corto (HU-16) |
| `tests/autenticar.test.ts` | 5 | Cabecera, esquema, vencido, usuario inexistente (HU-16) |
| `tests/openapi.test.ts` | 3 | Los 6 endpoints, `bearerAuth` y ejemplo del caso 1 (HU-17) |
| `tests/serializar.test.ts` | 2 | JSON de la API con importes en texto (HU-17) |
| `tests/formato.test.ts` | 6 | Formato de números en español |
| `tests/validaciones/*.test.ts` | 38 | Empresa, escenario, históricos y líneas (Sprint 1) |
| `tests/smoke.test.ts` | 1 | Arranque de Vitest |

`npm run typecheck`: 0 errores. `npm run lint`: 0 avisos. `npm run build`: compila.

---

## 5. Supuestos para validar con el Product Owner

1. **Coeficientes con 2 decimales.** El ingeniero pidió que los resultados se muestren con 2 decimales y redondeo. `a` y `b` se muestran con 2 decimales (`Y = 195,47 + 14,34X`) y la API los devuelve como `"760.00"`. El plan (C.5) decía 4 decimales. El cálculo sigue usando los valores exactos: las unidades de los casos 1, 2 y 3 no cambian.
2. **Método de pares e impares con n par.** X va de 2 en 2 sin cero (…, −3, −1, 1, 3, …). El Product Owner explicó solo el caso impar.
3. **Los ids son texto (cuid)**, no números como decía el plan. La API los devuelve como texto.
4. **El gerente no entra a la web**: ve "Tu cuenta es de consulta. Usa la aplicación móvil." y consulta por la API (C.4).
5. **El analista que crea una empresa queda asignado a ella** automáticamente (C.4).
6. **Precio de una línea con subcategorías:** no se usa; sus ventas son la suma de las de sus subcategorías.
7. **Período con proyección negativa:** no se distribuye ni se valora; muestra "—" y no entra en los totales.
8. **Acceso denegado en la web:** mostraba la página de error general (HTTP 500). Corregido el 31/12 en `feature/TI-00-base-sprint3`: ahora lleva a `/sin-acceso`, que explica el motivo sin revelar el nombre de la empresa.

---

## 6. Cambios fuera del plan

| Commit | Autor | Qué | Por qué |
|---|---|---|---|
| `6bbe421` CAL-01 | Sebastián | Cálculo igual al Excel y proyección por pares e impares | Pedido del Product Owner (Sprint 1, publicado con TI-00.2) |
| `6db653d` TI-16.3 (complemento) | Sebastián | Control de acceso en las 9 páginas de escenario, editar empresa y títulos de pestaña | TI-16.3 dejó páginas sin `exigirAccesoEmpresa`: un usuario podía abrir escenarios de otra empresa con el enlace |
| `8816367` | Sebastián | `a` y `b` con 2 decimales | Pedido del ingeniero (supuesto 1) |
| `49b1493` UI-02 | Sebastián | Login a pantalla completa, colores, menú "Escenario actual" | Sin sesión, el menú del login mostraba los nombres de todas las empresas |

---

## 7. Registro por fechas (`git log --format="%h %an %ad %s" --date=short`)

Solo commits de tareas en `main`; los merges están en la sección 3.

| Fecha | Commit | Autor | Tarea |
|---|---|---|---|
| 28/12 | `6bbe421` | Sebastian | CAL-01: cálculo igual al Excel y proyección por pares e impares |
| 28/12 | `8dde47b` | Sebastian | TI-00.2: base del Sprint 2 |
| 29/12 | `333fe07` | JosueGalvez12 | TI-01.4: modelo usuario_empresa, hash bcrypt, helpers de acceso y seed |
| 29/12 | `207ae5b` | Sebastian | TI-12.1: distribución de unidades por línea con remanente |
| 29/12 | `fc685b4`, `b5f93d3` | MIRANDANDRES | TI-17.1: contrato OpenAPI y documentación con Swagger |
| 29/12 | `f637cb6` | MIRANDANDRES | TI-16.1: token JWT con expiración y endpoint de login |
| 30/12 | `c1bfe23` | Sebastian | TI-13.1: ventas brutas por línea y período con control de cuadre |
| 30/12 | `d37d789` | Sebastian | TI-14.1: indicadores del resumen del presupuesto |
| 30/12 | `3c61f0b` | Sebastian | TI-23.1: distribución y ventas brutas por subcategoría |
| 30/12 | `6b8aa5a` | JosueGalvez12 | TI-01.5: gestión de usuarios con rol y empresas asignadas |
| 30/12 | `479a852` | JosueGalvez12 | TI-12.2: tabla de distribución de unidades por línea |
| 30/12 | `c60306d` | JosueGalvez12 | TI-13.2: tabla de ventas brutas por línea y período |
| 30/12 | `d0a3db0` | JosueGalvez12 | TI-14.2: pantalla de resumen del presupuesto con indicadores |
| 30/12 | `d790db4`, `9c9898f` | JosueGalvez12 | TI-23.2: registro y detalle de subcategorías |
| 30/12 | `a3bfde2` | MIRANDANDRES | TI-16.2: protección de la API con token y acceso por empresa |
| 30/12 | `2d574b1` | MIRANDANDRES | TI-16.3: inicio de sesión web y control de acceso por empresa |
| 30/12 | `3cad1f4` | MIRANDANDRES | TI-17.2: endpoints de consulta |
| 30/12 | `6db653d`, `8816367`, `49b1493` | Sebastian | Complemento de acceso, 2 decimales e interfaz (sección 6) |

Comparado con el calendario: HU-01 debía cerrarse el 29/12 y se cerró el 30/12. HU-12, HU-13 y HU-16 se cerraron el 30/12, como estaba previsto. HU-14, HU-17 y HU-23, previstas para el 31/12 y el 01/01, también se cerraron el 30/12.

---

## 8. Guion de la Sprint Review (10 minutos)

**Fecha:** por definir. Antes de empezar: `docker compose up -d`, `npm run db:seed` y `npm run dev`. Usuarios del seed en la sección 9.

| Minuto | Quién | Qué muestra |
|---|---|---|
| 0–1 | Sebastián | Objetivo del sprint y las 7 historias terminadas |
| 1–4 | Francisco | Login como `admin@`; **Usuarios** (rol y empresas); escenario Base de Calzados Andinos → **Líneas** → **Resultados** (distribución 1 782 / 1 386 / 792 y ventas 152 262,00, "Cuadra") → **Resumen** (38,45 · 12,90 % · Damas); **Caso 3**: subcategorías de Damas y 154 026,00 |
| 4–6 | Sebastián | El motor: un solo `calcularPresupuesto` para web y API; `npm test` en vivo (158 en verde); caso de subcategorías que no suman 100 % con los dos motivos a la vez |
| 6–9 | Justin | `/api/v1/docs`: login → token; sin token → **401** (CP-13); gerente con Empresa Trimestral → **403** (CP-14); `/resumen` del caso 1 con `"152262.00"` |
| 9–10 | Sebastián | Supuestos para el Product Owner (sección 5) y qué sigue en el Sprint 3 |

---

## 9. Instalación desde cero

Probada el 30/12/2026 clonando `main` (`a82aa02`) desde GitHub en una carpeta nueva y siguiendo el README de Windows:

| Paso | Resultado |
|---|---|
| Copiar `.env.example` y generar `JWT_SECRET` | OK |
| Base de datos | Se usó una base aparte (`proyecsales_prueba`) en el mismo contenedor, para no tocar datos existentes |
| `npm install` | OK |
| `npx prisma migrate dev` | Aplicó las 5 migraciones |
| `npm run db:seed` | Cargó Calzados Andinos, Empresa Trimestral, Caso 3 y los 3 usuarios |
| `npm test` y `npm run typecheck` | 158 en verde, 0 errores |
| `npm run build` y servidor | Compila; la web y la API responden |

**Hallazgo:** el README no decía cómo iniciar sesión. Se agregó la sección "Usuarios de ejemplo" en este mismo cierre.

---

## 10. Capturas para el documento

1. Login a pantalla completa.
2. `/usuarios` como administrador (rol y empresas de cada usuario).
3. Resultados del caso 1: tabla de distribución por línea con "Cuadra".
4. Resultados del caso 1: tabla de ventas brutas con total 152 262,00 USD.
5. Resumen del caso 1: 38,45 · 12,90 % · Damas, y los controles.
6. Subcategorías de Damas (caso 3) y su resumen con 154 026,00.
7. Motivos de bloqueo: subcategorías que no suman 100 %.
8. `/api/v1/docs` (Swagger) con la lista de endpoints.
9. Respuesta **401** sin token (CP-13).
10. Respuesta **403** del gerente con Empresa Trimestral (CP-14).
11. `npm test` con las 158 pruebas en verde.
12. Tablero de Trello con las tarjetas en Terminado.
