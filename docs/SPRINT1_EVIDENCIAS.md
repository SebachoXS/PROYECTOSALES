# Evidencias del Sprint 1 – ProyecSales, Grupo 2

**Objetivo del Sprint 1:** el analista configura una empresa con sus datos y obtiene la ecuación de mínimos cuadrados y la proyección de unidades, con resultados iguales a los casos 1 y 2.

**Resultado:** objetivo cumplido en las ramas de las historias. Con el seed, la pantalla de resultados muestra `Y = 1 000 + 80X` → 1 240 / 1 320 / 1 400 (total 3 960) para el caso 1, y `Y = 245,6667 + 7,1714X` → 296 / 310 / 325 / 339 (total 1 270) para el caso 2.

**Cambio pedido por el Product Owner:** el cálculo usa el método de **pares e impares** (X centrada, ΣX = 0; b = ΣXY / ΣX², a = ΣY / n) en lugar de X = 1..n. Las proyecciones y los totales no cambian; cambian a, ΣX, ΣX², ΣXY y la ecuación mostrada (ver supuesto 11).

| Integrante | Rol |
|---|---|
| Sebastián Pauta | Scrum Master |
| Justin Miranda | Desarrollador |
| Francisco Gálvez | Desarrollador |

---

## 1. Criterios de aceptación

Estado al cierre: **Cumplido** = implementado, con pruebas y comprobado en pantalla con el seed. Cada criterio pasa a `main` cuando se integra el PR de su historia.

| Criterio | Cómo se comprueba | Estado |
|---|---|---|
| PA-02.1 Registrar y editar empresa | `/empresas` → "Nueva empresa" (nombre, unidad, USD) → aparece en la tabla; Editar cambia los datos | Cumplido |
| PA-02.2 Nombre único y campos obligatorios | Registrar "  calzados   andinos " con el seed cargado → "Ya existe una empresa con el nombre…"; campos vacíos → mensaje junto al campo. `tests/validaciones/empresa.test.ts` | Cumplido |
| PA-02.3 Unidad de medida visible | Ficha de la empresa, ficha del escenario, históricos y resultados muestran la unidad ("pares") | Cumplido |
| PA-03.1 Crear escenario con tipo de período y horizonte | Ficha de la empresa → "Nuevo escenario" (Semanal/Mensual/Trimestral/Anual, horizonte 1–12, por defecto 3). `tests/validaciones/escenario.test.ts` | Cumplido |
| PA-03.2 Varios escenarios por empresa / editar | Lista de escenarios en la ficha de la empresa; el tipo de período no se puede cambiar si hay históricos | Cumplido |
| PA-03.3 Duplicar escenario | "Duplicar" → "Base (copia)", luego "Base (copia 2)"; copia independiente de históricos y líneas, en transacción | Cumplido |
| PA-04.1 Tabla editable de históricos | `/escenarios/[id]/historicos`: X de solo lectura, etiqueta, unidades, Agregar período, Enter en la última fila, Eliminar | Cumplido |
| PA-04.2 X consecutiva y renumeración | Eliminar una fila renumera X = 1..n; se guarda en transacción | Cumplido |
| PA-04.3 Unidades enteras ≥ 0 | −5, vacío y 2,5 rechazados con mensaje junto a la celda; 0 aceptado. `tests/validaciones/historicos.test.ts` | Cumplido |
| PA-06.1 Líneas con participación y precio | `/escenarios/[id]/lineas`: orden, línea, participación %, precio USD y fila de total | Cumplido |
| PA-06.2 Participación debe sumar 100 % | Total en rojo y mensaje "La participación suma 99,99 %; debe sumar 100 %"; el cálculo queda bloqueado. `tests/validaciones/lineas.test.ts` | Cumplido |
| PA-06.3 Precio válido | Precio 0, −1 y 10,555 rechazados con mensaje junto a la celda | Cumplido |
| PA-07.1 Tabla de cálculo y sumatorias | Resultados: Período, X centrada, Y, X², XY con totales; caso 1 (n = 5, impar): X = −2 … 2; n, ΣX, ΣY, ΣX², ΣXY = 5; 0; 5 000; 10; 800. Caso 2 (n = 6, par): X = −5, −3, −1, 1, 3, 5; ΣX² = 70; ΣXY = 502 | Cumplido |
| PA-07.2 Coeficientes a y b | b = ΣXY/ΣX² = 80 y a = ΣY/n = 1 000 (caso 1); b = 7,1714 y a = 245,6667 (caso 2). `tests/calculo/minimosCuadrados.test.ts` | Cumplido |
| PA-07.3 Ecuación e interpretación | "Y = 1 000 + 80X" y "Cada período se venden en promedio 80 pares más"; con n par la interpretación da el cambio por período (2b = 14,3429); casos "menos" y "constantes" probados | Cumplido |
| PA-07.4 Bloqueo del cálculo (CP-11 y CP-12) | Escenario con 4 períodos y 99,99 % muestra **los dos** motivos con enlaces para corregir | Cumplido |
| PA-08.1 Proyección de h períodos | Caso 1: 1 240 / 1 320 / 1 400 (total 3 960); caso 2: 296 / 310 / 325 / 339 (total 1 270). `tests/calculo/proyeccion.test.ts` | Cumplido |
| PA-08.2 Redondeo HALF_UP y negativos | 2,5 → 3; 1 239,5 → 1 240; −2,5 → −3. Caso negativo: 0 / −20 / −40, total 0, −20 y −40 "No válida: negativa" | Cumplido |
| PA-08.3 Horizonte 1–12 y advertencia h > 6 | h = 0 y 13 rechazados; h = 7 muestra la advertencia de mayor incertidumbre | Cumplido |

---

## 2. Definición de Hecho

- [x] Código en TypeScript siguiendo la estructura de la PARTE B (sin `src/`, Server Actions, Prisma 6 + SQLite).
- [x] Cálculos con decimal.js y `ROUND_HALF_UP`; sin `Math.round` ni `Number.prototype.toFixed` en cálculos.
- [x] Validaciones con Zod en funciones puras, con mensajes en español junto al campo.
- [x] Pruebas unitarias en verde (`npm test`: 59 pruebas en 8 archivos).
- [x] `npx tsc --noEmit` sin errores, `npm run lint` sin avisos y `npm run build` compila.
- [x] Casos 1 y 2 del seed comprobados en pantalla.
- [x] README con instalación para Windows, probada desde cero en una copia limpia del repositorio.
- [x] Un commit por tarea con el formato `TI-XX.X: descripción` (excepción: TI-01.3, ver supuestos).
- [ ] Cada historia integrada a `main` mediante PR revisado (pendiente: PR de HU-02 a TI-00, ver sección 3).
- [ ] Tablero de Trello con todas las tarjetas en Terminado (se hace fuera del código).

---

## 3. Pull Requests

Los PR deben integrarse **en este orden**: cada rama se creó a partir de la anterior, así que, integrados en este orden y con **Merge pull request** (sin squash), no habrá conflictos.

| N.º | Historia | Rama | Revisor | Estado |
|---|---|---|---|---|
| #1 | IT-01 (TI-01.1) | `feature/IT-01-arquitectura` | Sebastián | Integrado (2026-12-21) |
| #2 | IT-01: Arquitectura, repositorio y base de datos | `feature/IT-01-arquitectura` | Sebastián | Integrado (2026-12-21) |
| — | HU-02: Registrar empresa | `feature/HU-02-empresas` | Justin | Por abrir |
| — | HU-03: Crear escenario de presupuesto | `feature/HU-03-escenarios` | Francisco | Por abrir |
| — | HU-04: Registrar ventas históricas | `feature/HU-04-historicos` | Sebastián | Por abrir |
| — | HU-06: Registrar líneas con participación y precio | `feature/HU-06-lineas` | Justin | Por abrir |
| — | HU-07: Calcular a, b, ecuación e interpretación | `feature/HU-07-calculo` | Francisco | Por abrir |
| — | HU-08: Proyectar unidades de h períodos | `feature/HU-08-proyeccion` | Justin | Por abrir |
| — | TI-00: Cierre del Sprint 1 | `feature/TI-00-sprint-review` | Francisco | Por abrir |

> Al abrir cada PR, completar el número y el autor desde GitHub (pestaña *Pull requests*). Capturar la lista de PR e `Insights → Contributors` para la Review.

---

## 4. Resultado de `npm test`

Ejecutado en una copia limpia del repositorio tras `npm install`, `npx prisma migrate dev` y `npm run db:seed`:

```
 Test Files  8 passed (8)
      Tests  59 passed (59)
```

| Archivo | Qué prueba |
|---|---|
| `tests/smoke.test.ts` | decimal.js redondea 2,5 → 3 |
| `tests/validaciones/empresa.test.ts` | normalización del nombre y campos obligatorios |
| `tests/validaciones/escenario.test.ts` | horizonte 1–12 y `nombreCopia` |
| `tests/validaciones/historicos.test.ts` | unidades enteras ≥ 0, CP-12 y renumeración |
| `tests/validaciones/lineas.test.ts` | CP-11 con decimal.js, precios y nombres repetidos |
| `tests/calculo/minimosCuadrados.test.ts` | casos 1, 2, negativo, b = 0 y n < 2 |
| `tests/calculo/proyeccion.test.ts` | proyección de los casos, HALF_UP, h fuera de rango y advertencia h > 6 |
| `tests/formato.test.ts` | coma decimal, U+202F y ceros sobrantes |

---

## 5. Supuestos tomados

1. **Reasignación de tareas por tiempo:** el Scrum Master (Sebastián) ejecutó TI-02.1, TI-03.1, TI-04.1, TI-04.2, TI-06.1, TI-06.2 y TI-07.3, que estaban asignadas a Justin y Francisco. Los commits llevan el nombre de quien hizo el trabajo.
2. **Ramas encadenadas:** para no esperar cada merge, HU-03 salió de HU-02; HU-04 y HU-06 de HU-03; HU-07 integró HU-04 y HU-06; y HU-08 integró HU-07. Por eso los PR se integran en el orden de la sección 3.
3. El commit de TI-01.3 se llama `feat: initialize project with Next.js, Prisma, and Vitest` y no sigue el formato `TI-XX.X`. No se reescribió porque ya está en `main`.
4. El signo de b en la interpretación se decide con b redondeado a 4 decimales (lo que se muestra), para no decir "más" o "menos" cuando en pantalla aparece 0.
5. Ecuación con b negativo: `Y = 60 − 20X` (signo menos tipográfico).
6. Los nombres de escenario y de línea se comparan sin mayúsculas y sin espacios sobrantes, igual que los de empresa.
7. La columna "Orden" de las líneas es la posición en la tabla (como X en los históricos).
8. Las líneas se pueden guardar con una suma distinta de 100 % (borrador); los históricos se pueden guardar con menos de 5 períodos. En ambos casos se avisa y el cálculo queda bloqueado.
9. Al eliminar una línea padre se eliminan sus subcategorías (`onDelete: Cascade`, Sprint 2).
10. `formatearUSD` escribe la moneda después del importe: "152 262,00 USD".
11. **Método de pares e impares** (indicado por el Product Owner). Con **n impar**, el período del medio es X = 0 y X va de 1 en 1 (−2, −1, 0, 1, 2), como lo explicó el Product Owner. Con **n par**, el Product Owner no explicó cómo hacerlo; se usa la forma habitual de los libros de presupuestos, X de 2 en 2 (−5, −3, −1, 1, 3, 5), y **queda pendiente de confirmar**. En ese caso b es el cambio por cada 2 unidades de X, así que la interpretación muestra el cambio por período (2b). Los períodos proyectados siguen la misma numeración (n = 5: X = 3, 4, 5; n = 6: X = 7, 9, 11, 13).
12. Los cálculos guardados antes de este cambio quedan en el historial con el método `X_CONSECUTIVA`; al abrir Resultados se recalculan con el método nuevo (origen "Cambio al método de pares e impares").

---

## 6. Guion de la Sprint Review (8 minutos)

Preparación: `npm run db:seed` y `npm run dev`; abrir http://localhost:3000.

| Min. | Quién | Qué muestra |
|---|---|---|
| 0:00–1:00 | Sebastián | Objetivo del sprint, equipo, tablero de Trello y lista de PR |
| 1:00–2:00 | Justin | Estructura del proyecto (Next 15, Prisma 6, SQLite) e instalación desde el README |
| 2:00–3:00 | Francisco | Modelo de datos (`docs/modelo-datos.md`, `parentId`) y Empresas: registrar, nombre duplicado rechazado, unidad de medida |
| 3:00–4:00 | Justin | Escenarios (Calzados Andinos → "Base"): tipo de período, horizonte, duplicar → "Base (copia)" |
| 4:00–5:00 | Justin | Ventas históricas: tabla editable, error con −5, renumeración al eliminar, aviso de mínimo 5 |
| 5:00–6:00 | Francisco | Líneas: 45/35/20 = 100 %; cambiar a 19,99 → total en rojo y cálculo bloqueado |
| 6:00–7:30 | Sebastián | Calcular el caso 1 (n impar, X = −2 … 2: Y = 1 000 + 80X; 1 240 / 1 320 / 1 400; total 3 960) y el caso 2 (n par: Y = 245,6667 + 7,1714X; total 1 270); `npm test` en verde |
| 7:30–8:00 | Sebastián | Cierre: qué queda para el Sprint 2 (API con JWT, subcategorías, distribución por línea) |

---

## 7. Burndown (fechas reales según `git log`)

Horas planificadas: **52 h** (16 tareas). Solo se registran las fechas en que hubo commits; no se inventa avance diario.

| Fecha | Tareas terminadas ese día | Horas | Horas restantes |
|---|---|---|---|
| Inicio | — | — | 52 |
| 2026-12-21 | TI-01.1, TI-01.3, TI-01.2, TI-02.1, TI-02.2 | 17 | 35 |
| 2026-12-22 | TI-07.1, TI-07.2, TI-08.1, TI-03.1, TI-04.1, TI-04.2, TI-06.1, TI-06.2, TI-07.3, TI-08.2, TI-00.1 | 35 | 0 |

Detalle de commits:

```
2026-12-21  Sebastian      TI-01.1: definir tecnologías, README, convenciones y guía de ejecución del sprint
2026-12-21  Sebastian      TI-01.1: definir roles del equipo en el README
2026-12-21  MIRANDANDRES   feat: initialize project with Next.js, Prisma, and Vitest   (TI-01.3)
2026-12-21  JosueGalvez12  TI-01.2: modelo de datos Prisma y diagrama entidad-relación
2026-12-21  Sebastian      TI-02.1: registro, edición y listado de empresas
2026-12-21  JosueGalvez12  TI-02.2: validar nombre duplicado y campos obligatorios de empresa
2026-12-22  Sebastian      TI-07.1 … TI-08.2 y TI-00.1 (ver sección 3)
```

---

## 8. Retrospectiva

**Qué salió bien**
- El motor de cálculo es puro y está probado: los casos 1 y 2 coinciden exactamente con la referencia, incluido el redondeo HALF_UP.
- La guía `SPRINT1_EJECUCION.md` con tareas pequeñas y criterios claros permitió avanzar rápido.
- La instalación desde cero funciona con SQLite, sin instalar servidores.

**Qué mejorar**
- El trabajo se concentró al final: el 21 de diciembre solo se completó IT-01 y HU-02, y el resto se hizo el 22 con reasignación de tareas al Scrum Master.
- Las dependencias en cadena (HU-02 → HU-03 → HU-04/HU-06 → HU-07 → HU-08) bloquearon a los desarrolladores mientras esperaban los merges.
- No todos los commits siguieron la convención (`feat:` en TI-01.3).

**Acciones para el Sprint 2**
- Revisar y aprobar los PR en menos de un día para no bloquear la cadena.
- Hacer una daily corta para detectar antes las tareas atrasadas.
- Repartir las tareas de modo que cada integrante tenga una historia que no dependa de otra.
