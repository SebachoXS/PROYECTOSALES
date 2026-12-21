# SPRINT1_EJECUCION.md – ProyecSales, Grupo 2

> **Cómo se usa este archivo**
> 1. Está en la raíz del repositorio `PROYECTOSALES` (lo sube Sebastián en TI-01.1) y `CLAUDE.md` le dice a Claude que lo lea.
> 2. Cada integrante abre el repositorio en VS Code con **su propia cuenta de Claude** (Claude Code) y su Git configurado con **su nombre y el correo de su GitHub**.
> 3. Le escribe a su Claude solo: **`ejecuta TI-02.1`** (la tarea que le toca según la tabla).
> 4. Claude hace la tarea, ejecuta las pruebas, hace el commit y el push. Luego avisa por el grupo y sigue la siguiente persona.

---

## PARTE A – Instrucciones para Claude (léelas siempre antes de ejecutar una tarea)

Cuando el usuario diga **"ejecuta TI-XX.X"**:

1. **Busca el bloque** de esa tarea en la PARTE D. Ejecuta **solo** esa tarea; no adelantes tareas de otros integrantes.
2. **Verifica el autor:** ejecuta `git config user.name` y `git config user.email`. El nombre debe corresponder al **Responsable** del bloque. Si no coincide o falta el correo, detente y pide al usuario que lo configure (`git config --global user.name "..."` y `git config --global user.email "correo-de-su-github"`).
3. **Verifica los requisitos** ("Requiere") del bloque: que las tareas o PR anteriores estén en `main` o en la rama. Si falta algo, detente y dilo.
4. **Prepara la rama:**
   ```bash
   git checkout main && git pull
   git checkout <rama>            # o: git checkout -b <rama>   si no existe (local ni en origin)
   git pull origin <rama>         # si ya existe en GitHub
   git merge main                 # trae lo último integrado
   ```
5. **Implementa** exactamente lo que pide el bloque, respetando la PARTE B (reglas técnicas) y la PARTE C (dominio). Si algo no está definido, elige la opción más simple, escríbela como comentario `// Supuesto:` y menciónala al final.
6. **Comprueba:** `npx vitest run` (todas pasan), `npx tsc --noEmit` (sin errores) y `npm run build` cuando el bloque toque pantallas. Si la tarea es de pantalla, explica al usuario cómo probarla en `npm run dev`.
7. **Commit y push** con el mensaje del bloque (puedes agregar un cuerpo con los criterios PA cubiertos):
   ```bash
   git add -A
   git commit -m "<mensaje del bloque>"
   git push -u origin <rama>
   ```
8. Si el bloque dice **"Cierra la historia"**, indica al usuario que abra el Pull Request en GitHub (`https://github.com/SebachoXS/PROYECTOSALES/compare/main...<rama>`), con el título y el revisor indicados, y que el revisor lo apruebe antes de integrarlo a `main` (Merge pull request, sin squash).
9. **Informe final** al usuario, en español y breve: qué archivos creaste, qué criterios PA cubre, resultado de las pruebas, supuestos y el mensaje para el grupo: *"TI-XX.X terminada y subida a <rama>. Sigue: <siguiente tarea y responsable>"*.

Nunca: compartas cuentas, hagas commits a nombre de otro, uses `git push --force` en ramas compartidas, ni modifiques archivos que pertenecen a otra tarea salvo para integrarlos (importar una función, agregar un enlace).

---

## PARTE B – Reglas técnicas (obligatorias)

**Stack y versiones (instalar siempre con versión explícita; `@latest` trae Next 16 y Prisma 7, que NO se usan):**
- Next.js **15.x** (App Router) + TypeScript + React 19. En Next 15 `params` y `searchParams` son `Promise` y se usan con `await`.
- La web del Sprint 1 usa **solo Server Actions** (archivos `actions.ts` con `"use server"`). Nada de Route Handlers todavía. `app/api/v1/` es una carpeta reservada con un `README.md` (la API con JWT/`jose`/`bcryptjs` es del Sprint 2).
- **SQLite** (archivo local `prisma/dev.db`, no hay que instalar ningún servidor) + **Prisma 6.x** (`prisma/schema.prisma`, `provider = "sqlite"`, generador `prisma-client-js`, `DATABASE_URL="file:./dev.db"` en `.env`; no usar `prisma.config.ts` ni adaptadores).
- Limitaciones de SQLite que se respetan: **no usar `enum` de Prisma** (los valores fijos se guardan como `String` y se validan con Zod y constantes en `lib/constantes.ts`); **no usar atributos `@db.*`** (`Decimal` sí se usa, sin `@db.Decimal`); la unicidad sin mayúsculas se logra con la columna `nombreNormalizado`. El archivo `.db` no se sube a GitHub: cada uno lo crea con `migrate` + `seed`.
- **decimal.js** para todo cálculo: redondeo con `Decimal.ROUND_HALF_UP`. **Prohibido** `Math.round` y `Number.prototype.toFixed` en cálculos; usar `Decimal.toDecimalPlaces()` / `Decimal.toFixed()`.
- **Zod** para validar formularios. **Vitest** para pruebas, con `vite-tsconfig-paths` para el alias `@/`.
- Estilos: CSS simple (CSS Modules o `globals.css`); sin librerías de componentes.

**Estructura de carpetas (sin `src/`):**
```
app/                      pantallas y Server Actions
  empresas/               HU-02
  escenarios/[id]/        HU-03, HU-04 (historicos/), HU-06 (lineas/), HU-07/08 (resultados/)
  api/v1/README.md        reservado Sprint 2
lib/
  prisma.ts               cliente Prisma único (singleton)
  calculo/                motor puro: minimosCuadrados.ts, redondeo.ts, proyeccion.ts
  validaciones/           empresa.ts, escenario.ts, historicos.ts, lineas.ts (funciones puras + esquemas Zod)
  formato.ts              formateo de números
prisma/schema.prisma, prisma/seed.ts
tests/                    calculo/*.test.ts, validaciones/*.test.ts
docs/                     modelo-datos.md, SPRINT1_EVIDENCIAS.md
```

**Calidad:** todo en español (interfaz, mensajes, comentarios). Funciones del motor y validaciones **puras** (sin base de datos) para que Vitest las pruebe sin base de datos. Errores al usuario con mensajes claros junto al campo.

**Ramas (una por historia):**

| Historia | Rama | Revisor del PR |
|---|---|---|
| IT-01 | `feature/IT-01-arquitectura` | Sebastián |
| HU-02 | `feature/HU-02-empresas` | Justin |
| HU-03 | `feature/HU-03-escenarios` | Francisco |
| HU-04 | `feature/HU-04-historicos` | Sebastián |
| HU-06 | `feature/HU-06-lineas` | Justin |
| HU-07 | `feature/HU-07-calculo` | Francisco |
| HU-08 | `feature/HU-08-proyeccion` | Justin |
| TI-00 | `feature/TI-00-sprint-review` | Francisco |

---

## PARTE C – Dominio (lo que el sistema debe cumplir)

**Producto:** ProyecSales, presupuesto de ventas por mínimos cuadrados, multiempresa. **Objetivo del Sprint 1:** el analista configura una empresa con sus datos y obtiene la ecuación de mínimos cuadrados y la proyección de unidades, con resultados iguales a los casos 1 y 2.

**Modelo de cálculo** (X = 1..n consecutiva, Y = unidades):
1. Sumatorias n, ΣX, ΣY, ΣX², ΣXY.
2. b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)
3. a = (ΣY − b·ΣX) / n
4. Ecuación Y = a + b·X. Interpretación: b > 0 "Cada período se venden en promedio b <unidad> más"; b < 0 "… b <unidad> menos"; b = 0 "Las ventas se mantienen constantes en a <unidad> por período".
5. Proyección para X = n+1 … n+h (h de 1 a 12): unidades = redondeoHALF_UP(a + b·X) a entero. Negativa → advertencia, se marca no válida y **no entra al total** (no se reemplaza por 0). Total = suma de las unidades **redondeadas** válidas. Si h > 6 → advertencia de mayor incertidumbre.

**Reglas de datos:**
- Empresa: nombre obligatorio y único comparando sin mayúsculas y sin espacios al inicio y al final (también al editar); unidad de medida obligatoria (p. ej. "pares"), aparece en todas las pantallas de resultados; moneda USD.
- Escenario: nombre obligatorio, único dentro de la empresa; tipo de período SEMANAL, MENSUAL, TRIMESTRAL o ANUAL (no editable si ya tiene históricos); horizonte entero 1 a 12, por defecto 3. Una empresa tiene varios escenarios. **Duplicar** = copia independiente en una transacción (escenario, históricos y líneas), nombre "<nombre> (copia)" o "(copia 2)", "(copia 3)" si ya existe, reasignando `parentId` de las líneas a los nuevos ids.
- Históricos: unidades enteras ≥ 0 (negativo, vacío o decimal se rechaza con mensaje); etiqueta opcional (si vacía se muestra "Período X"); X la asigna el sistema, consecutiva desde 1, sin huecos; al eliminar se renumera. **Mínimo 5 períodos** para calcular (CP-12).
- Líneas: nombre, participación en % con hasta 2 decimales (> 0 y ≤ 100), precio > 0 con hasta 2 decimales, orden. La suma de participaciones debe ser **exactamente 100** (con decimal.js) para calcular (CP-11); un escenario sin líneas también bloquea. Si fallan CP-11 y CP-12 a la vez, se muestran ambos motivos.
- Formato en pantalla: coma decimal y espacio fino `\u202F` como separador de miles (1 240; 14,3429; 152 262,00). a y b con 4 decimales (si son enteros se muestran sin decimales: 80, 760).

**Casos de prueba de referencia:**
- **Caso 1 – Calzados Andinos, mensual, unidad "pares":** 850, 920, 980, 1 080, 1 170 (Enero a Mayo). Líneas Damas 45 % a 38,00; Caballeros 35 % a 45,00; Niños 20 % a 28,00. h = 3. → n = 5; ΣX = 15; ΣY = 5 000; ΣX² = 55; ΣXY = 15 800; b = 80; a = 760; proyección 1 240 / 1 320 / 1 400; total 3 960.
- **Caso 2 – Empresa Trimestral, unidad "unidades":** 210, 230, 228, 255, 270, 281. Líneas A 40 % a 12,50; B 30 % a 8,00; C 20 % a 20,00; D 10 % a 5,75. h = 4. → n = 6; ΣX = 21; ΣY = 1 474; ΣX² = 91; ΣXY = 5 410; b = 14,342857…; a = 195,466667…; proyección 296 / 310 / 325 / 339; total 1 270.
- **Caso negativo:** 100, 80, 60, 40, 20; h = 3 → b = −20; a = 120; proyección 0 / −20 / −40; total 0 (−20 y −40 no válidos).
- **HALF_UP:** 2,5 → 3; 1 239,5 → 1 240; −2,5 → −3.

---

## PARTE D – Tareas en orden de ejecución

| Paso | Tarea | Responsable | Rama | Requiere |
|---|---|---|---|---|
| 1 | TI-01.1 | Sebastián | IT-01 | — |
| 2 | TI-01.3 | Justin | IT-01 | TI-01.1 |
| 3 | TI-01.2 | Francisco | IT-01 (cierra) | TI-01.3 |
| 4 | TI-02.1 | Francisco | HU-02 | IT-01 en main |
| 5 | TI-07.1 | Sebastián | HU-07 | IT-01 en main (en paralelo con 4) |
| 6 | TI-02.2 | Francisco | HU-02 (cierra) | TI-02.1 |
| 7 | TI-07.2 | Sebastián | HU-07 | TI-07.1 |
| 8 | TI-03.1 | Justin | HU-03 (cierra) | HU-02 en main |
| 9 | TI-08.1 | Sebastián | HU-08 | TI-07.2 |
| 10 | TI-04.1 | Justin | HU-04 | HU-03 en main |
| 11 | TI-06.1 | Francisco | HU-06 | HU-03 en main (en paralelo con 10) |
| 12 | TI-04.2 | Justin | HU-04 (cierra) | TI-04.1 |
| 13 | TI-06.2 | Francisco | HU-06 (cierra) | TI-06.1 |
| 14 | TI-07.3 | Justin | HU-07 (cierra) | HU-04 y HU-06 en main |
| 15 | TI-08.2 | Francisco | HU-08 (cierra) | HU-07 en main |
| 16 | TI-00.1 | Sebastián | TI-00 (cierra) | todo en main |

---

### TI-01.1 – Definir tecnologías y crear el repositorio con ramas y README
- **Responsable:** Sebastián Pauta · **Historia:** IT-01 · **Rama:** `feature/IT-01-arquitectura` · **Horas:** 3
- **Requiere:** repositorio `SebachoXS/PROYECTOSALES` con el commit inicial; Francisco y Justin agregados como colaboradores (Settings → Collaborators, rol Write).
- **Hacer:**
  1. Crear la rama desde `main`.
  2. `README.md`: nombre ProyecSales, descripción, objetivo del Sprint 1, integrantes y roles, stack con versiones (PARTE B), estrategia de ramas (tabla de la PARTE B), convención de commits `TI-XX.X: descripción`, flujo de PR con revisión obligatoria, sección "Instalación" (la completa Justin en TI-01.3).
  3. `.gitignore` para Node/Next (`node_modules`, `.next`, `.env`, `coverage`, `*.db`, `*.db-journal`).
  4. Copiar este archivo como `SPRINT1_EJECUCION.md` en la raíz y crear `CLAUDE.md` con: "Antes de cualquier tarea lee `SPRINT1_EJECUCION.md` y sigue la PARTE A. Responde en español."
  5. `docs/decisiones-tecnicas.md`: tabla con cada tecnología, versión y motivo (Next 15 + Server Actions, Prisma 6, SQLite (sin servidor, ideal para el desarrollo en equipo; para el despliegue en Render del Sprint 3 se evaluará un disco persistente o migrar a PostgreSQL cambiando solo el `provider`), decimal.js por el redondeo HALF_UP de Excel, Vitest, Zod; Sprint 2: jose + bcryptjs; Sprint 3: Render; móvil Kotlin).
- **Commit:** `TI-01.1: definir tecnologías, README, convenciones y guía de ejecución del sprint`

### TI-01.3 – Crear la estructura del proyecto web y la conexión a la base de datos
- **Responsable:** Justin Miranda · **Historia:** IT-01 · **Rama:** `feature/IT-01-arquitectura` · **Horas:** 4
- **Requiere:** TI-01.1 en la rama.
- **Hacer:**
  1. Crear el proyecto Next.js 15 en la raíz del repositorio existente sin borrar README, CLAUDE.md ni docs (si `create-next-app` no acepta la carpeta con archivos, créalo en una carpeta temporal y mueve los archivos). Opciones: TypeScript, ESLint, App Router, sin `src/`, alias `@/*`, sin Tailwind.
  2. Instalar con versión explícita: `npm i next@15 react@19 react-dom@19 @prisma/client@6 decimal.js zod` y `npm i -D prisma@6 vitest vite-tsconfig-paths`.
  3. `npx prisma init --datasource-provider sqlite`. `.env.example` con `DATABASE_URL="file:./dev.db"` y el comentario de JWT para el Sprint 2.
  4. `lib/prisma.ts` con el singleton de PrismaClient (evita múltiples conexiones en desarrollo).
  5. Crear la estructura de carpetas de la PARTE B con archivos vacíos o `README.md` donde haga falta; `app/api/v1/README.md` explicando que es para el Sprint 2.
  6. `vitest.config.ts` con `vite-tsconfig-paths`, entorno `node`; `tests/smoke.test.ts` que importe `decimal.js` y verifique `new Decimal(2.5).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber() === 3`.
  7. Scripts en `package.json`: `dev`, `build`, `start`, `lint`, `test` (`vitest run`), `db:migrate` (`prisma migrate dev`), `db:seed` y la sección `"prisma": { "seed": "tsx prisma/seed.ts" }` (instalar `tsx` como dev).
  8. Layout base (`app/layout.tsx`) con encabezado "ProyecSales", navegación a Empresas, `lang="es"`, estilos simples en `globals.css`. `app/page.tsx` redirige a `/empresas`.
  9. Completar la sección "Instalación" del README para Windows: copiar `.env.example` a `.env` (no hay que instalar base de datos), `npm install`, `npx prisma migrate dev`, `npm run db:seed`, `npm test`, `npm run dev`.
- **Comprobar:** `npm test` pasa, `npm run build` compila.
- **Commit:** `TI-01.3: estructura del proyecto Next.js 15, Prisma 6 y conexión a SQLite`

### TI-01.2 – Diseñar el modelo de datos y el diagrama entidad-relación (con id_padre en líneas)
- **Responsable:** Francisco Gálvez · **Historia:** IT-01 · **Rama:** `feature/IT-01-arquitectura` · **Horas:** 4 · **Cierra la historia**
- **Requiere:** TI-01.3 en la rama.
- **Hacer:** en `prisma/schema.prisma`:
  - Sin `enum` (SQLite): `tipoPeriodo String` con valores `SEMANAL | MENSUAL | TRIMESTRAL | ANUAL` y `rol String` con `ADMINISTRADOR | ANALISTA | GERENTE`. Crear `lib/constantes.ts` con `TIPOS_PERIODO` y `ROLES` como arreglos `as const` y sus tipos TypeScript; comentar en el esquema los valores permitidos.
  - `Empresa`: id (cuid), nombre, nombreNormalizado (`@unique`), unidadMedida, moneda (`@default("USD")`), createdAt, updatedAt, escenarios.
  - `Escenario`: id, empresaId (relación, `onDelete: Cascade`), nombre, tipoPeriodo, horizonte `Int @default(3)`, createdAt, updatedAt, ventas, lineas; `@@unique([empresaId, nombre])`.
  - `VentaHistorica`: id, escenarioId (`onDelete: Cascade`), x `Int`, etiqueta `String?`, unidades `Int`; `@@unique([escenarioId, x])`.
  - `LineaProducto`: id, escenarioId (`onDelete: Cascade`), nombre, participacion `Decimal`, precio `Decimal` (sin `@db.*`; los 2 decimales los garantiza Zod), orden `Int`, parentId `String?` con autorrelación "Subcategorias" (padre/hijos) para HU-23 del Sprint 2.
  - `Usuario` (para el Sprint 2): id, email `@unique`, nombre, passwordHash, rol, createdAt.
  - Nunca `Float`. Nombres de tablas con `@@map` en snake_case (`empresa`, `escenario`, `venta_historica`, `linea_producto`, `usuario`).
  - Ejecutar `npx prisma migrate dev --name modelo_inicial` y `npx prisma generate`.
  - `docs/modelo-datos.md`: diagrama entidad-relación en Mermaid (`erDiagram`), tabla por entidad con campo, tipo, restricción y descripción, y explicación de `parentId`.
- **Comprobar:** la migración se aplica; `npm run build` compila.
- **Commit:** `TI-01.2: modelo de datos Prisma y diagrama entidad-relación`
- **PR:** "IT-01: Arquitectura, repositorio y base de datos" → revisor **Sebastián** → integrar a `main`.

### TI-02.1 – Crear el registro, edición y listado de empresas
- **Responsable:** Francisco Gálvez · **Historia:** HU-02 · **Rama:** `feature/HU-02-empresas` · **Horas:** 4
- **Requiere:** IT-01 en `main`.
- **Hacer:**
  - `app/empresas/page.tsx`: tabla de empresas (nombre, unidad, moneda, n.º de escenarios, acciones Ver y Editar) y formulario "Nueva empresa" (nombre, unidad de medida, moneda fija USD mostrada).
  - `app/empresas/[id]/editar/page.tsx`: formulario de edición precargado.
  - `app/empresas/[id]/page.tsx`: ficha de la empresa (datos y un espacio "Escenarios" que completará HU-03).
  - `app/empresas/actions.ts`: `crearEmpresa`, `editarEmpresa` (Server Actions) que guardan `nombreNormalizado`, usan `revalidatePath` y devuelven `{ ok, errores }` para mostrar mensajes. Validación básica de campos vacíos (la completa TI-02.2).
- **Criterios:** PA-02.1, PA-02.3 (la unidad se ve en la ficha).
- **Commit:** `TI-02.1: registro, edición y listado de empresas`

### TI-02.2 – Validar duplicados y campos obligatorios
- **Responsable:** Francisco Gálvez · **Historia:** HU-02 · **Rama:** `feature/HU-02-empresas` · **Horas:** 2 · **Cierra la historia**
- **Requiere:** TI-02.1.
- **Hacer:**
  - `lib/validaciones/empresa.ts`: `normalizarNombre(nombre)` (trim, minúsculas, espacios internos múltiples a uno) y `esquemaEmpresa` (Zod: nombre 2–100 caracteres, unidad 1–30, mensajes en español).
  - En las actions: validar con Zod; antes de crear o editar, buscar otra empresa con el mismo `nombreNormalizado` (excluyendo la propia al editar) y devolver "Ya existe una empresa con el nombre «X»". Capturar también el error `P2002` de Prisma.
  - Mostrar los errores junto a cada campo y conservar lo escrito.
  - `tests/validaciones/empresa.test.ts`: "Calzados Andinos" y "  calzados   andinos " normalizan igual; nombre vacío y unidad vacía rechazados; nombre válido aceptado.
- **Criterios:** PA-02.2.
- **Commit:** `TI-02.2: validar nombre duplicado y campos obligatorios de empresa`
- **PR:** "HU-02: Registrar empresa" → revisor **Justin** → integrar a `main`.

### TI-07.1 – Implementar el servicio de sumatorias y coeficientes
- **Responsable:** Sebastián Pauta · **Historia:** HU-07 · **Rama:** `feature/HU-07-calculo` · **Horas:** 4
- **Requiere:** IT-01 en `main`. Puede hacerse en paralelo con HU-02 (solo toca `lib/calculo`).
- **Hacer:** `lib/calculo/minimosCuadrados.ts` con funciones puras usando decimal.js:
  - `calcularSumatorias(unidades: number[])` → `{ n, sumX, sumY, sumX2, sumXY }` (Decimal), con X = 1..n.
  - `calcularCoeficientes(unidades: number[])` → `{ sumatorias, a, b }` con precisión completa (configurar `Decimal.set({ precision: 40 })`). Lanza error si n < 2 o si el denominador es 0.
  - `ecuacionTexto(a, b)` → "Y = 760 + 80X" (con signo correcto si b < 0, a y b a 4 decimales sin ceros sobrantes).
  - `interpretacion(a, b, unidad)` → textos de la PARTE C (incluye b = 0).
  - Tipos exportados en `lib/calculo/tipos.ts`.
- **Commit:** `TI-07.1: servicio de sumatorias y coeficientes por mínimos cuadrados`

### TI-07.2 – Escribir pruebas unitarias con los casos 1 y 2
- **Responsable:** Sebastián Pauta · **Historia:** HU-07 · **Rama:** `feature/HU-07-calculo` · **Horas:** 3
- **Requiere:** TI-07.1.
- **Hacer:**
  - `tests/calculo/minimosCuadrados.test.ts`: caso 1 (sumatorias, b = 80, a = 760, ecuación "Y = 760 + 80X", interpretación con "pares"); caso 2 (sumatorias, b y a a 4 decimales 14,3429 y 195,4667, y con 6 decimales 14,342857 y 195,466667); caso negativo (b = −20, a = 120, interpretación "menos"); b = 0 (5 valores iguales → "constantes"); n < 2 lanza error.
  - `prisma/seed.ts`: borra y crea los casos 1 y 2 completos (empresa, escenario "Base", históricos con etiquetas Enero…Mayo / T1-2025…T2-2026, líneas). Idempotente.
- **Comprobar:** `npm test` pasa; `npm run db:seed` carga los datos.
- **Commit:** `TI-07.2: pruebas unitarias de los casos 1 y 2 y datos de ejemplo`

### TI-03.1 – Crear escenarios con tipo de período y horizonte
- **Responsable:** Justin Miranda · **Historia:** HU-03 · **Rama:** `feature/HU-03-escenarios` · **Horas:** 4 · **Cierra la historia**
- **Requiere:** HU-02 en `main`.
- **Hacer:**
  - `lib/validaciones/escenario.ts`: `esquemaEscenario` (Zod: nombre obligatorio, tipoPeriodo `z.enum(TIPOS_PERIODO)` de `lib/constantes.ts`, horizonte entero 1–12, por defecto 3) y `nombreCopia(nombre, existentes)` → "X (copia)", "X (copia 2)"…
  - En `app/empresas/[id]/page.tsx`: lista de escenarios (nombre, tipo de período, horizonte, n.º de períodos, acciones Abrir, Editar, Duplicar) y formulario "Nuevo escenario".
  - `app/escenarios/[id]/page.tsx`: ficha del escenario con datos, edición y enlaces a Históricos, Líneas y Resultados (las pantallas las crean las siguientes tareas).
  - `app/escenarios/actions.ts`: `crearEscenario`, `editarEscenario` (rechaza cambiar el tipo de período si hay históricos), `duplicarEscenario` (transacción: copia escenario, ventas y líneas; reasigna `parentId` con un mapa id viejo → id nuevo).
  - `tests/validaciones/escenario.test.ts`: horizonte 0 y 13 rechazados, 1 y 12 aceptados; `nombreCopia` con y sin copias previas.
- **Criterios:** PA-03.1, PA-03.2, PA-03.3.
- **Commit:** `TI-03.1: escenarios con tipo de período, horizonte y duplicado`
- **PR:** "HU-03: Crear escenario de presupuesto" → revisor **Francisco** → integrar a `main`.

### TI-08.1 – Implementar la proyección con redondeo aritmético (HALF_UP)
- **Responsable:** Sebastián Pauta · **Historia:** HU-08 · **Rama:** `feature/HU-08-proyeccion` (crearla desde `feature/HU-07-calculo`: `git checkout -b feature/HU-08-proyeccion feature/HU-07-calculo`) · **Horas:** 3
- **Requiere:** TI-07.2.
- **Hacer:**
  - `lib/calculo/redondeo.ts`: `redondearHalfUp(valor: Decimal.Value, decimales = 0): Decimal`.
  - `lib/calculo/proyeccion.ts`: `proyectar(a, b, n, h)` → `{ periodos: { x, valorExacto, unidades, valida }[], total, advertencias: string[] }`; valida h entre 1 y 12; negativos marcados `valida = false`, fuera del total, con advertencia; h > 6 agrega advertencia de incertidumbre.
  - `tests/calculo/proyeccion.test.ts`: caso 1 (1 240/1 320/1 400, total 3 960), caso 2 (296/310/325/339, total 1 270), caso negativo (0/−20/−40, total 0, 2 no válidos), HALF_UP (2,5 → 3; 1 239,5 → 1 240; −2,5 → −3), h = 0 y h = 13 lanzan error, h = 7 tiene advertencia.
- **Criterios:** PA-08.1, PA-08.2, PA-08.3.
- **Commit:** `TI-08.1: proyección de unidades con redondeo HALF_UP`

### TI-04.1 – Crear la tabla editable de ventas históricas
- **Responsable:** Justin Miranda · **Historia:** HU-04 · **Rama:** `feature/HU-04-historicos` · **Horas:** 5
- **Requiere:** HU-03 en `main`.
- **Hacer:**
  - `app/escenarios/[id]/historicos/page.tsx` + componente cliente `TablaHistoricos.tsx`: columnas X (solo lectura), Etiqueta, Unidades (en la unidad de la empresa), Eliminar; botón "Agregar período" (y Enter en la última fila agrega otra); botón "Guardar".
  - `app/escenarios/[id]/historicos/actions.ts`: `guardarHistoricos(escenarioId, filas)` reemplaza los históricos del escenario en una transacción, asignando X = 1..n en el orden de la tabla.
  - Contador visible "n períodos (mínimo 5 para calcular)".
- **Criterios:** PA-04.1, PA-04.2.
- **Commit:** `TI-04.1: tabla editable de ventas históricas`

### TI-06.1 – Crear el registro de líneas con participación y precio
- **Responsable:** Francisco Gálvez · **Historia:** HU-06 · **Rama:** `feature/HU-06-lineas` · **Horas:** 4
- **Requiere:** HU-03 en `main`.
- **Hacer:**
  - `app/escenarios/[id]/lineas/page.tsx` + componente cliente `TablaLineas.tsx`: columnas Orden, Línea, Participación (%), Precio (USD), Eliminar; agregar fila; guardar; fila de total de participación.
  - `app/escenarios/[id]/lineas/actions.ts`: `guardarLineas(escenarioId, filas)` reemplaza las líneas del nivel principal (`parentId = null`) en una transacción, guardando participación y precio como Decimal.
  - Nota visible: "La última línea recibe el remanente al distribuir (Sprint 2)".
- **Criterios:** PA-06.1.
- **Commit:** `TI-06.1: registro de líneas con participación y precio`

### TI-04.2 – Validar períodos consecutivos, mínimo 5 y unidades positivas
- **Responsable:** Justin Miranda · **Historia:** HU-04 · **Rama:** `feature/HU-04-historicos` · **Horas:** 2 · **Cierra la historia**
- **Requiere:** TI-04.1.
- **Hacer:**
  - `lib/validaciones/historicos.ts`: `esquemaFilaHistorico` (unidades entero ≥ 0, obligatorio; etiqueta opcional ≤ 40), `renumerar(filas)` → X = 1..n, `validarParaCalculo(unidades[])` → lista de errores ("Se necesitan al menos 5 períodos históricos; hay N" – CP-12).
  - Usarlo en la action y en la tabla: mensaje junto a la celda con error; no guarda si hay errores.
  - `tests/validaciones/historicos.test.ts`: −5, vacío y 2,5 rechazados; 0 aceptado; 4 períodos → error CP-12; 5 → sin error; renumeración tras eliminar el período 3 de 6.
- **Criterios:** PA-04.3, PA-07.4 (regla de mínimo 5).
- **Commit:** `TI-04.2: validar unidades, períodos consecutivos y mínimo de 5`
- **PR:** "HU-04: Registrar ventas históricas" → revisor **Sebastián** → integrar a `main`.

### TI-06.2 – Validar que la participación sume 100 %
- **Responsable:** Francisco Gálvez · **Historia:** HU-06 · **Rama:** `feature/HU-06-lineas` · **Horas:** 2 · **Cierra la historia**
- **Requiere:** TI-06.1.
- **Hacer:**
  - `lib/validaciones/lineas.ts`: `esquemaLinea` (nombre obligatorio y único en el escenario; participación > 0 y ≤ 100 con hasta 2 decimales; precio > 0 con hasta 2 decimales) y `validarParticipacion(lineas)` → errores: sin líneas → "Registre al menos una línea"; suma ≠ 100 → "La participación suma X %; debe sumar 100 %" (CP-11), comparando con decimal.js.
  - En la tabla: el total de participación se pinta en rojo si no es 100 y muestra el mensaje; precios inválidos con mensaje junto a la celda. Se permite **guardar** con suma ≠ 100 (borrador), pero el cálculo queda bloqueado.
  - `tests/validaciones/lineas.test.ts`: 45/35/20 válido; 33,33/33,33/33,34 válido; 45/35/19,99 → CP-11; sin líneas → error; precio 0, −1 y 10,555 rechazados.
- **Criterios:** PA-06.2, PA-06.3.
- **Commit:** `TI-06.2: validar participación al 100 % y precios`
- **PR:** "HU-06: Registrar líneas con participación y precio" → revisor **Justin** → integrar a `main`.

### TI-07.3 – Crear la pantalla de resultados con ecuación e interpretación
- **Responsable:** Justin Miranda · **Historia:** HU-07 · **Rama:** `feature/HU-07-calculo` · **Horas:** 3 · **Cierra la historia**
- **Requiere:** HU-04 y HU-06 en `main` (el paso 4 de la PARTE A hace `git merge main` en la rama).
- **Hacer:**
  - `lib/formato.ts`: `formatearEntero`, `formatearDecimal(valor, decimales)` (coma decimal, `\u202F` para miles, sin ceros sobrantes cuando se pida), `formatearUSD`.
  - `app/escenarios/[id]/resultados/page.tsx` (Server Component): carga escenario, empresa, históricos y líneas; ejecuta `validarParaCalculo` y `validarParticipacion`; si hay errores muestra **todos** los motivos y un enlace para corregir; si no, muestra: tabla de cálculo (X, Y, X², XY y fila de totales), sumatorias (n, ΣX, ΣY, ΣX², ΣXY), b y a con 4 decimales, ecuación y la interpretación con la unidad de medida de la empresa. Deja un contenedor `<section id="proyeccion">` para la tabla de TI-08.2.
  - Botón "Calcular" en la ficha del escenario que lleva a esta pantalla.
  - `tests/formato.test.ts`: 1240 → "1 240" (con `\u202F`), 14,342857 a 4 → "14,3429", 80 → "80".
- **Criterios:** PA-07.1, PA-07.2, PA-07.3, PA-07.4, PA-06.2 (bloqueo en pantalla).
- **Commit:** `TI-07.3: pantalla de resultados con ecuación e interpretación`
- **PR:** "HU-07: Calcular a, b, ecuación e interpretación" → revisor **Francisco** → integrar a `main`.

### TI-08.2 – Mostrar la tabla de proyección
- **Responsable:** Francisco Gálvez · **Historia:** HU-08 · **Rama:** `feature/HU-08-proyeccion` · **Horas:** 2 · **Cierra la historia**
- **Requiere:** HU-07 en `main` (el paso 4 de la PARTE A hace `git merge main`).
- **Hacer:**
  - Componente `app/escenarios/[id]/resultados/TablaProyeccion.tsx`: columnas Período (X y etiqueta "Período X"), Valor de la recta (a + bX, 2 decimales), Unidades proyectadas (entero, con la unidad de medida), Estado (válida / "No válida: negativa"); fila Total (solo válidas); advertencias (negativos, h > 6) arriba de la tabla.
  - Insertarlo en el contenedor `#proyeccion` de la pantalla de resultados llamando a `proyectar(a, b, n, escenario.horizonte)`.
- **Criterios:** PA-08.1, PA-08.2 (en pantalla con el seed).
- **Commit:** `TI-08.2: tabla de proyección de unidades`
- **PR:** "HU-08: Proyectar unidades de h períodos" → revisor **Justin** → integrar a `main`.

### TI-00.1 – Actualizar el tablero, el documento y preparar la Sprint Review
- **Responsable:** Sebastián Pauta · **Historia:** todas · **Rama:** `feature/TI-00-sprint-review` · **Horas:** 3 · **Cierra la historia**
- **Requiere:** todas las historias en `main`.
- **Hacer:**
  - `docs/SPRINT1_EVIDENCIAS.md`: tabla de todos los criterios PA con cómo se comprueba y estado; checklist de la Definición de Hecho; lista de PR con autor y revisor (sacar de GitHub); resultado de `npm test`; supuestos tomados; guion de la Review (8 minutos: cada integrante muestra su parte con los casos 1 y 2 del seed); burndown y retrospectiva **con las fechas reales** en que se hizo cada tarea (según `git log --format="%h %an %ad %s" --date=short`), sin inventar avance diario.
  - Revisar que el README esté completo y que la instalación funcione desde cero.
  - Fuera del código: mover las tarjetas de Trello a Terminado y capturar el tablero, la lista de PR y `Insights → Contributors`.
- **Commit:** `TI-00.1: evidencias del Sprint 1 y guion de la Sprint Review`
- **PR:** "TI-00: Cierre del Sprint 1" → revisor **Francisco** → integrar a `main`.
