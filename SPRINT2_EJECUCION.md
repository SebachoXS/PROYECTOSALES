# SPRINT2_EJECUCION.md – ProyecSales, Grupo 2

> **Cómo se usa**
> 1. Sebastián ejecuta primero **TI-00.2**: publica la base en `main` y sube este archivo a la raíz del repositorio. **Nadie más empieza hasta que ese Pull Request esté integrado.**
> 2. Cada integrante abre el repositorio en VS Code con **su propia cuenta de Claude** y con Git configurado con **su nombre y el correo de su GitHub**.
> 3. Le escribe a su Claude: **`lee SPRINT2_EJECUCION.md y ejecuta TI-12.1`** (la tarea que le toca en la tabla de la PARTE D).
> 4. Claude programa la tarea, corre las pruebas, hace el commit y el push. Luego el integrante avisa en el grupo.
>
> Antes de cada commit, lee lo que cambió Claude: cada uno debe poder explicar su parte en la Review.

**Objetivo del Sprint 2:** el presupuesto completo (con subcategorías) se consulta de forma segura por API. Son 7 historias y 31 puntos.

**Fechas del Sprint 2:** lunes 28/12/2026 al viernes 01/01/2027. El Sprint 3 (app móvil y despliegue) empieza el sábado 02/01/2027 y las clases terminan el 08/01/2027. La Sprint Review todavía no tiene fecha.

| Día | Rondas (PARTE D) | Al terminar el día debe estar |
|---|---|---|
| Lun 28/12 | 0 | Base publicada en `main` |
| Mar 29/12 | 1 y 2 | HU-01 cerrada, motor de ventas brutas y login de la API |
| Mié 30/12 | 3 y 4 | HU-12, HU-13 y HU-16 cerradas |
| Jue 31/12 | 5 y empezar la 6 | HU-14 cerrada |
| Vie 01/01 | Terminar la 6 y la 7 | HU-17 y HU-23 cerradas, evidencias listas |

Son fechas planificadas. Si el jueves HU-14 o HU-16 no están en `main`, el viernes se prioriza HU-17 y HU-23 pasa al Sprint 3.

---

## PARTE A – Instrucciones para Claude (léelas antes de cada tarea)

Cuando el usuario diga **"ejecuta TI-XX.X"**:

1. **Ubica el bloque** en la PARTE D y ejecuta **solo** esa tarea.
2. **Verifica el autor** con `git config user.name` y `git config user.email`. Debe corresponder al **Responsable** del bloque. Si no coincide, detente y pide al usuario que configure sus propios datos. Nunca hagas un commit a nombre de otro integrante.
3. **Revisa que no haya trabajo sin guardar** con `git status`. Si hay cambios que no son de esta tarea, detente y pregunta. No los borres, no uses `git stash` ni `git checkout -- .` por tu cuenta.
4. **Comprueba lo que "Requiere" el bloque.** Una tarea previa vale si su commit está en `main` o en la rama de su historia en GitHub (`git fetch`, luego `git log origin/<rama> --oneline`). Si falta, detente y di qué falta y quién la hace.
5. **Prepara la rama** según el caso:
   ```bash
   git fetch origin
   # a) la rama de la historia ya existe en GitHub:
   git checkout <rama> && git pull origin <rama>
   # b) no existe y lo requerido ya está en main:
   git checkout main && git pull && git checkout -b <rama>
   # c) no existe y lo requerido sigue en la rama de otra historia:
   git checkout -b <rama> origin/<rama-requerida>
   # en a) y c), trae además lo último integrado:
   git merge origin/main
   ```
   Si la fusión da conflictos, resuélvelos conservando el trabajo de ambos y explica al usuario qué elegiste. Si no está claro, pregunta.
6. **Lee el código real antes de escribir.** Los nombres de archivos y funciones de este documento salen de `main` al 21/12/2026. La base pudo cambiar después (interfaz nueva, historial de cálculos, método pares/impares). Si un nombre cambió, adáptate al código y no lo reviertas. Los nombres **nuevos** de la PARTE C sí son obligatorios, porque los demás dependen de ellos.
7. Después de cambiar de rama o de traer cambios: `npm install`, `npx prisma migrate dev` y `npx prisma generate`.
8. **Implementa** lo que pide el bloque y respeta las PARTES B y C. Si algo no está definido, elige lo más simple, márcalo con `// Supuesto:` y menciónalo al final.
9. **Comprueba:** `npm test` y `npm run typecheck` siempre; `npm run build` si tocaste pantallas, rutas o middleware. Todo debe pasar. No borres ni desactives pruebas para lograrlo.
10. **Commit y push.** Revisa `git status`, agrega solo los archivos de la tarea y confirma que `.env` no está incluido:
    ```bash
    git add <archivos de la tarea>
    git commit -m "<mensaje del bloque>"
    git push -u origin <rama>
    ```
11. Si el bloque dice **"Cierra la historia"**, da al usuario el enlace `https://github.com/SebachoXS/proyecsales/compare/main...<rama>`, el título, el revisor y una descripción con los criterios PA cubiertos y el resultado de `npm test`. El revisor prueba, comenta y aprueba. Se integra con **Create a merge commit** (sin squash).
12. **Informe final** breve en español: archivos, criterios PA, resultado de las pruebas, supuestos y este mensaje para el grupo: *"TI-XX.X terminada y subida a `<rama>`. Ya se puede hacer: <tareas que dependían de esta>"*.

**Cuando el usuario diga "revisa el PR de HU-XX":** baja la rama, corre las pruebas, verifica cada criterio PA de la historia en la aplicación y entrega una lista de hallazgos. El usuario escribe los comentarios y aprueba desde su cuenta. No apruebes ni integres por él.

Nunca uses `git push --force`, no subas `.env` y no cambies archivos de otra tarea salvo para integrar la tuya.

---

## PARTE B – Reglas técnicas

- **Stack:** Next.js 15 (App Router, `params` y `searchParams` con `await`), React 19, TypeScript, Prisma 6 con **PostgreSQL**, Zod, Vitest y decimal.js. No actualices a Next 16 ni a Prisma 7. No cambies de base de datos.
- **Web:** Server Actions. **API:** Route Handlers en `app/api/v1/**/route.ts`, con runtime de Node.
- **Seguridad:** `jose` para JWT (HS256) y `bcryptjs` para contraseñas. No uses `bcrypt` ni `jsonwebtoken`. Las contraseñas y los hashes nunca se devuelven ni se escriben en consola.
- **Cálculo:** usa `D`, `aDecimal` y `redondearHalfUp` de `lib/calculo`. Prohibidos `Math.round` y `Number.prototype.toFixed`. El motor es de funciones puras, sin base de datos.
- **Una sola fuente de cálculo:** la web y la API llaman a `calcularPresupuesto`. No repitas fórmulas en pantallas ni en endpoints.
- **Formato en pantalla:** funciones de `lib/formato.ts`. Los textos van en español, con la unidad de medida y la moneda de la empresa.
- **Pruebas:** en `tests/`, sin base de datos. Los casos compartidos están en `tests/casos.ts`.

**Ramas, revisores y dueños de archivos** (para evitar conflictos):

| Historia | Rama | Programa | Revisa el PR |
|---|---|---|---|
| Base | `feature/TI-00-base-sprint2` | Sebastián | Francisco |
| HU-01 | `feature/HU-01-usuarios` | Francisco | Sebastián |
| HU-12 | `feature/HU-12-distribucion` | Sebastián y Francisco | Justin |
| HU-13 | `feature/HU-13-ventas-brutas` | Sebastián y Francisco | Justin |
| HU-14 | `feature/HU-14-resumen` | Sebastián y Francisco | Justin |
| HU-23 | `feature/HU-23-subcategorias` | Sebastián y Francisco | Justin |
| HU-16 | `feature/HU-16-autenticacion` | Justin | Francisco |
| HU-17 | `feature/HU-17-endpoints` | Justin | Sebastián |
| Cierre | `feature/TI-00-cierre-sprint2` | Sebastián | Francisco |

| Archivos | Solo los modifica |
|---|---|
| `lib/calculo/**` y sus pruebas | Sebastián |
| `prisma/**`, pantallas de `app/escenarios/**` y `app/usuarios/**` | Francisco (excepto la protección de TI-16.3) |
| `app/api/v1/**`, `lib/auth/token.ts`, `lib/auth/sesion.ts`, `lib/api/**`, `middleware.ts`, `app/login/**` | Justin |

---

## PARTE C – Dominio y contratos

### C.1 Modelo de cálculo (continúa los pasos 1 a 5 del Sprint 1)

6. **Unidades por línea.** Todas menos la última: `redondeo(unidades del período × participación ÷ 100)`. La última línea, según `orden`, recibe el remanente. Si el remanente es negativo, el cálculo se **bloquea** y se pide corregir los porcentajes.
7. **Unidades por subcategoría** (opcional). Misma regla dentro de la categoría: suman 100 % y la última recibe el remanente.
8. **Ventas brutas** = unidades × precio, por línea y período. Si la línea tiene subcategorías, sus ventas son la suma de las ventas de estas, cada una con su precio; el precio de la categoría no se usa.
9. **Controles de cuadre:** suma de líneas = total proyectado; suma de subcategorías = unidades de su categoría; ventas por líneas = ventas por períodos.
10. **Resumen:** precio promedio = ventas brutas ÷ unidades; crecimiento = (último − primero) ÷ primero × 100, en ventas brutas; línea líder = la de mayores ventas brutas.

Supuestos fijados:
- Un período con proyección negativa **no se distribuye ni se valora**: sus celdas muestran "—" y no entra en los totales.
- El crecimiento usa el primer y el último período válidos. Es `null` ("No aplica") si hay menos de 2 válidos o si las ventas del primero son 0.
- El precio promedio es `null` si las unidades son 0.
- Si hay empate en la línea líder, gana la de menor `orden`. Si las ventas totales son 0, es `null`.
- Con el método pares/impares, si ya está en la base, se distribuyen las unidades que ese método proyecte. El método por defecto sigue siendo X = 1, 2, …, n.

### C.2 Valores de referencia (las pruebas deben dar exactamente esto)

**Caso 1 – Calzados Andinos.** Damas 45 % a 38; Caballeros 35 % a 45; Niños 20 % a 28; h = 3.

| Concepto | X = 6 | X = 7 | X = 8 | Total |
|---|---|---|---|---|
| Unidades | 1 240 | 1 320 | 1 400 | 3 960 |
| Damas / Caballeros / Niños | 558 / 434 / 248 | 594 / 462 / 264 | 630 / 490 / 280 | 1 782 / 1 386 / 792 |
| Ventas Damas | 21 204,00 | 22 572,00 | 23 940,00 | 67 716,00 |
| Ventas Caballeros | 19 530,00 | 20 790,00 | 22 050,00 | 62 370,00 |
| Ventas Niños | 6 944,00 | 7 392,00 | 7 840,00 | 22 176,00 |
| Ventas totales | 47 678,00 | 50 754,00 | 53 830,00 | **152 262,00** |

Precio promedio 38,45; crecimiento 12,90 %; línea líder Damas.

**Caso 2 – Empresa Ficticia.** A 40 % a 12,50; B 30 % a 8,00; C 20 % a 20,00; D 10 % a 5,75; h = 4.

| Concepto | X = 7 | X = 8 | X = 9 | X = 10 | Total |
|---|---|---|---|---|---|
| Unidades | 296 | 310 | 325 | 339 | 1 270 |
| A / B / C / D | 118 / 89 / 59 / 30 | 124 / 93 / 62 / 31 | 130 / 98 / 65 / 32 | 136 / 102 / 68 / 33 | 508 / 382 / 254 / 126 |
| Ventas totales | 3 539,50 | 3 712,25 | 3 893,00 | 4 065,75 | **15 210,50** |

Precio promedio 11,98; crecimiento 14,87 %; línea líder A (6 350,00).

**Caso 3 – caso 1 con subcategorías en Damas.** Botas 30 % a 55; Casual 50 % a 35; Sandalias 20 % a 25 (última).

| Concepto | X = 6 | X = 7 | X = 8 | Total |
|---|---|---|---|---|
| Botas / Casual / Sandalias | 167 / 279 / 112 | 178 / 297 / 119 | 189 / 315 / 126 | 534 / 891 / 357 |
| Ventas Damas | 21 750,00 | 23 160,00 | 24 570,00 | 69 480,00 |
| Ventas totales | 48 224,00 | 51 342,00 | 54 460,00 | **154 026,00** |

Precio promedio 38,90; crecimiento 12,93 %; línea líder Damas.

**Remanente negativo:** 4 líneas de 25 % con 2 unidades → 1 / 1 / 1 / −1 → bloqueado.

### C.3 Contrato del motor

`calcularPresupuesto` conserva sus campos actuales y agrega los siguientes. Los importes y unidades son `Decimal`.

```ts
// lib/calculo/tipos.ts
export type LineaEntrada = {
  id: number; nombre: string; participacion: ValorNumerico; precio: ValorNumerico;
  subcategorias?: { id: number; nombre: string; participacion: ValorNumerico; precio: ValorNumerico }[];
};
export type CeldaPeriodo = { x: number; unidades: Decimal | null; ventas: Decimal | null }; // null = período no válido
export type DetalleItem = {
  id: number; nombre: string; participacion: Decimal; precio: Decimal;
  periodos: CeldaPeriodo[]; totalUnidades: Decimal; totalVentas: Decimal;
};
export type DetalleLinea = DetalleItem & { subcategorias: DetalleItem[] }; // [] si no tiene
export type ControlCuadre = { nombre: string; cuadra: boolean; esperado: Decimal; obtenido: Decimal };
export type Presupuesto = {
  lineas: DetalleLinea[];
  totalesPorPeriodo: CeldaPeriodo[];
  totalUnidades: Decimal; totalVentas: Decimal;
  controles: ControlCuadre[];
};
export type Resumen = {
  totalUnidades: Decimal; totalVentas: Decimal;
  precioPromedio: Decimal | null; crecimiento: Decimal | null;
  lineaLider: { id: number; nombre: string; ventas: Decimal } | null;
  cuadra: boolean; // true si todos los controles cuadran
};
```

`EntradaCalculo` recibe `lineas?: LineaEntrada[]` y `ResultadoCalculo` devuelve `presupuesto?: Presupuesto` y `resumen?: Resumen`. Si se pasa `lineas`, las participaciones se toman de ahí. `participaciones` se mantiene para que las pruebas del Sprint 1 no cambien.

### C.4 Usuarios y acceso

| Rol | Web | API | Empresas |
|---|---|---|---|
| ADMINISTRADOR | Todo, y es el único que gestiona usuarios | Sí | Todas |
| ANALISTA | Empresas, escenarios, datos y resultados | Sí | Solo asignadas |
| GERENTE | No entra: "Tu cuenta es de consulta. Usa la aplicación móvil." | Sí | Solo asignadas |

Supuesto: cuando un analista crea una empresa, queda asignado a ella automáticamente.

### C.5 Contrato de la API

La ruta base es `/api/v1`. El documento del proyecto escribe `/api/auth/login` en PA-16.1; se usa `/api/v1/auth/login` para respetar la ruta base de la sección 1.3.

| Método | Ruta | Respuesta 200 |
|---|---|---|
| POST | `/auth/login` | `{ token, tipo: "Bearer", expiraEn, usuario: { id, nombre, correo, rol } }` |
| GET | `/empresas` | `{ datos: [{ id, nombre, unidadMedida, moneda }] }` |
| GET | `/empresas/{id}/escenarios` | `{ datos: [{ id, nombre, tipoPeriodo, horizonte }] }` |
| GET | `/escenarios/{id}/proyeccion` | `{ escenario, coeficientes: { a, b }, ecuacion, interpretacion, r2: null, periodos: [{ x, unidades, valida }], totalUnidades, advertencias }` |
| GET | `/escenarios/{id}/presupuesto` | `{ escenario, lineas: [{ id, nombre, participacion, precio, periodos: [{ x, unidades, ventas }], totalUnidades, totalVentas, subcategorias: [] }], totalesPorPeriodo, totalUnidades, totalVentas, controles: [{ nombre, cuadra }] }` |
| GET | `/escenarios/{id}/resumen` | `{ escenario, ecuacion, totalUnidades, totalVentas, precioPromedio, crecimiento, lineaLider: { id, nombre, ventas }, cuadra }` |

- `escenario` siempre es `{ id, nombre, empresa, unidadMedida, moneda, tipoPeriodo, horizonte }`, con `empresa` como texto.
- Las unidades van como número entero. Importes, porcentajes y precio promedio van como texto con 2 decimales y punto (`"152262.00"`). `a` y `b` van como texto con 4 decimales (`"760.0000"`). Así la app no pierde precisión.
- `expiraEn` son los segundos de validez (28800 para 8 horas). `r2` queda en `null` hasta HU-10 (Sprint 3).
- Todo error responde `{ error: { codigo, mensaje, motivos? } }`:

| Código | Cuándo | `codigo` / mensaje |
|---|---|---|
| 400 | Cuerpo o id inválido | `DATOS_INVALIDOS` |
| 401 | Credenciales incorrectas | `CREDENCIALES` / "Correo o contraseña incorrectos" (igual si el correo no existe) |
| 401 | Sin token (CP-13) o token inválido | `NO_AUTENTICADO` / "Token requerido" o "Token inválido" |
| 401 | Token vencido | `TOKEN_EXPIRADO` / "Token expirado" |
| 403 | Empresa no asignada (CP-14) | `SIN_ACCESO` / "No tiene acceso a esta empresa" |
| 404 | La empresa o el escenario no existe | `NO_ENCONTRADO` |
| 422 | Cálculo bloqueado (CP-11, CP-12, remanente negativo) | `CALCULO_BLOQUEADO`, con `motivos` |

**Fuera de este sprint:** app móvil, despliegue, gráfico de tendencia, R², coeficientes manuales, importar y exportar. La alerta de disponibilidad y el recálculo con confirmación quedan para el refinamiento con el Product Owner.

---

## PARTE D – Tareas

**Reparto propuesto.** Sigue la responsabilidad técnica de cada uno (sección 1.4 del documento): Sebastián el motor, Francisco la web y la base de datos, Justin la API. Las tareas de una misma ronda se hacen **en paralelo**.

| Ronda | Tarea | Responsable | Historia | Requiere | Horas |
|---|---|---|---|---|---|
| 0 | TI-00.2 Publicar la base | Sebastián | Base | — | 2 |
| 1 | TI-12.1 Motor de distribución | Sebastián | HU-12 | TI-00.2 en main | 3 |
| 1 | TI-01.4 Modelo de usuarios y accesos | Francisco | HU-01 | TI-00.2 en main | 3 |
| 1 | TI-17.1 Contrato OpenAPI | Justin | HU-17 | TI-00.2 en main | 3 |
| 2 | TI-13.1 Motor de ventas brutas | Sebastián | HU-13 | TI-12.1 | 3 |
| 2 | TI-01.5 Pantalla de usuarios | Francisco | HU-01 (cierra) | TI-01.4 | 3 |
| 2 | TI-16.1 Token y login de la API | Justin | HU-16 | TI-01.4 | 4 |
| 3 | TI-14.1 Motor del resumen | Sebastián | HU-14 | TI-13.1 | 2 |
| 3 | TI-12.2 Tabla de distribución | Francisco | HU-12 (cierra) | TI-12.1 | 2 |
| 3 | TI-16.2 Protección de endpoints | Justin | HU-16 | TI-16.1 | 3 |
| 4 | TI-23.1 Motor de subcategorías | Sebastián | HU-23 | TI-14.1 | 3 |
| 4 | TI-13.2 Tabla de ventas brutas | Francisco | HU-13 (cierra) | TI-13.1, HU-12 en main | 3 |
| 4 | TI-16.3 Inicio de sesión web | Justin | HU-16 (cierra) | TI-16.2, HU-01 en main | 4 |
| 5 | TI-14.2 Pantalla del resumen | Francisco | HU-14 (cierra) | TI-14.1, HU-13 en main | 3 |
| 6 | TI-17.2 Endpoints de consulta | Justin | HU-17 (cierra) | TI-17.1, HU-14 y HU-16 en main | 4 |
| 6 | TI-23.2 Pantalla de subcategorías | Francisco | HU-23 (cierra) | TI-23.1, HU-14 y HU-16 en main | 4 |
| 7 | TI-00.3 Cierre del sprint | Sebastián | Cierre | Todo en main | 3 |

Horas estimadas: Sebastián 16, Francisco 18, Justin 18. Total 52.

HU-23 es la única historia *Should*, por eso va al final. Si el tiempo no alcanza, pasa al Sprint 3 sin bloquear la API.

---

### TI-00.2 – Publicar la base del Sprint 2
- **Responsable:** Sebastián · **Rama:** `feature/TI-00-base-sprint2` · **Revisor:** Francisco
- **Situación:** `main` en GitHub llega hasta el 21/12. La computadora de Sebastián puede tener trabajo posterior sin subir (interfaz nueva, Docker, historial de cálculos, pares/impares en `feature/CAL-01-pares-impares`). Si los compañeros parten de `main` sin eso, habrá conflictos.
- **Hacer:**
  1. **No borres ni descartes nada.** Muestra al usuario `git status`, `git branch -vv` y `git log --oneline main..HEAD`, y resume qué trabajo no está en GitHub.
  2. Crea la rama **desde la rama actual**: `git checkout -b feature/TI-00-base-sprint2`. Los cambios sin commit pasan con ella. Agrúpalos en commits por tema (por ejemplo `CAL-01: …`), sin incluir `.env`. Si algo está a medias, pregunta si entra o no.
  3. Trae `origin/main`, resuelve conflictos y comprueba pruebas, tipos y `npm run build`. Verifica que la proyección con pares/impares, si existe, dé las mismas unidades en los casos 1 y 2, y agrega esa prueba si falta.
  4. Instala lo que usarán todos, para que nadie más toque `package-lock.json`: `npm i jose@6 bcryptjs@3`.
  5. En `.env.example` agrega `JWT_SECRET` (con el comando para generarlo: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`), `JWT_EXPIRES_IN="8h"` y `SEED_PASSWORD="Demo2026*"` (solo para desarrollo local).
  6. Copia este archivo a la raíz. Crea o actualiza `CLAUDE.md` con: "Antes de cualquier tarea lee `SPRINT2_EJECUCION.md` y sigue la PARTE A. Responde en español."
  7. Actualiza la instalación del README según lo que use la base (PostgreSQL instalado o en Docker) y comprueba que los pasos funcionan en una carpeta nueva.
- **Commit:** `TI-00.2: base del Sprint 2, dependencias de autenticación y guía de ejecución`
- **PR:** "TI-00.2: Base del Sprint 2". Francisco lo revisa instalando el proyecto desde cero en su computadora.
- **Antes de avisar al grupo:** Francisco y Justin deben ser colaboradores del repositorio (Settings → Collaborators).

### TI-12.1 – Motor de distribución por línea
- **Responsable:** Sebastián · **Rama:** `feature/HU-12-distribucion` · **Requiere:** TI-00.2 en `main`
- **Hacer:**
  - `lib/calculo/tipos.ts` con los tipos de C.3. Exportarlos desde `lib/calculo/index.ts`.
  - `lib/calculo/distribucion.ts`: `repartirConRemanente(total, participaciones)` devuelve las unidades y si el remanente es negativo. Es genérica, porque HU-23 la reutiliza.
  - `lib/calculo/presupuesto.ts`: `construirPresupuesto(filasProyeccion, lineas)`. En esta tarea llena unidades, totales de unidades y el control "Suma de líneas = total proyectado". Las ventas quedan en 0 hasta TI-13.1.
  - En `calcularPresupuesto`: aceptar `lineas` y devolver `presupuesto`. Agregar el código de bloqueo `REMANENTE_NEGATIVO` con el mensaje "El reparto del período X = N deja un remanente negativo en la última línea. Corrige los porcentajes de participación."
  - `tests/distribucion.test.ts`: casos 1 y 2 completos, remanente negativo, una sola línea al 100 %, período negativo sin distribuir. Agregar a `tests/casos.ts` las líneas con precio, sin cambiar lo existente.
- **Criterios:** PA-12.1, PA-12.2, PA-12.3 (motor)
- **Commit:** `TI-12.1: distribución de unidades por línea con remanente`

### TI-01.4 – Modelo de usuarios, roles y empresas asignadas
- **Responsable:** Francisco · **Rama:** `feature/HU-01-usuarios` · **Requiere:** TI-00.2 en `main`
- **Hacer:**
  - En `prisma/schema.prisma`: agregar `ADMINISTRADOR` al enum `Rol` y crear `UsuarioEmpresa` (`usuarioId`, `empresaId`, clave compuesta, `onDelete: Cascade` en ambos lados, `@@map("usuario_empresa")`), con sus relaciones en `Usuario` y `Empresa`. Migración: `npx prisma migrate dev --name usuarios_y_empresas_asignadas`. No uses el valor nuevo del enum dentro de la misma migración, porque PostgreSQL lo rechaza.
  - `lib/auth/contrasena.ts`: `hashContrasena` y `verificarContrasena` con bcryptjs (costo 10).
  - `lib/auth/acceso.ts`, funciones puras: tipo `UsuarioSesion = { id: number; nombre: string; correo: string; rol: Rol; empresaIds: number[] }`, `puedeVerEmpresa(usuario, empresaId)` y `filtroEmpresas(usuario)`, que devuelve el `where` de Prisma (`{}` para el administrador).
  - `prisma/seed.ts`: usuarios `admin@proyecsales.test`, `analista@proyecsales.test` (ambas empresas) y `gerente@proyecsales.test` (**solo Calzados Andinos**, para demostrar CP-14). La contraseña sale de `SEED_PASSWORD`. Debe poder ejecutarse varias veces.
  - `tests/acceso.test.ts`: administrador ve todo; gerente ve solo lo asignado; el hash es distinto del texto y se verifica bien; contraseña incorrecta rechazada.
  - Actualizar `docs/modelo-datos.md`.
- **Criterios:** PA-01.2 (regla), PA-01.3
- **Commit:** `TI-01.4: modelo de usuarios con rol, empresas asignadas y contraseña con hash`

### TI-17.1 – Contrato OpenAPI y página de documentación
- **Responsable:** Justin · **Rama:** `feature/HU-17-endpoints` · **Requiere:** TI-00.2 en `main`
- **Hacer:**
  - `lib/api/openapi.ts`: documento OpenAPI 3.0 con los 6 endpoints de C.5, sus parámetros, esquemas de respuesta y de error, códigos 200/400/401/403/404/422 que correspondan, seguridad `bearerAuth` y ejemplos con los valores del caso 1.
  - `app/api/v1/openapi.json/route.ts` lo sirve como JSON. `app/api/v1/docs/route.ts` sirve una página con Swagger UI desde el CDN de `swagger-ui-dist@5`. Ambas rutas son públicas. // Supuesto: la página de documentación necesita internet.
  - `tests/openapi.test.ts`: están los 6 endpoints, todos los GET exigen `bearerAuth` y el ejemplo del resumen contiene `"152262.00"`.
  - Actualizar `app/api/v1/README.md`.
- **Criterios:** PA-17.3
- **Commit:** `TI-17.1: contrato OpenAPI de la API y documentación con Swagger`
- El PR se abre recién en TI-17.2.

### TI-13.1 – Motor de ventas brutas
- **Responsable:** Sebastián · **Rama:** `feature/HU-13-ventas-brutas` · **Requiere:** TI-12.1
- **Hacer:** en `lib/calculo/presupuesto.ts`, calcular ventas por línea y período, totales por período y total del horizonte. Agregar el control "Ventas por líneas = ventas por períodos", calculando cada lado por separado para que la comprobación sea real. `tests/ventasBrutas.test.ts`: casos 1 y 2 celda por celda, precio con centavos y período negativo fuera de los totales.
- **Criterios:** PA-13.1, PA-13.2, PA-13.3 (motor)
- **Commit:** `TI-13.1: ventas brutas por línea y período con control de cuadre`

### TI-01.5 – Pantalla de gestión de usuarios
- **Responsable:** Francisco · **Rama:** `feature/HU-01-usuarios` · **Requiere:** TI-01.4 · **Cierra la historia**
- **Hacer:**
  - `lib/validaciones/usuario.ts` (Zod): nombre obligatorio, correo válido guardado en minúsculas, rol del enum, contraseña de 8 a 72 caracteres (bcrypt solo usa los primeros 72 bytes; valida bytes). Analista y gerente necesitan al menos una empresa.
  - `app/usuarios/page.tsx`: tabla (nombre, correo, rol, empresas) y formulario de alta con casillas de empresas. `app/usuarios/[usuarioId]/editar/page.tsx`: cambiar nombre, rol, empresas y, si se escribe, la contraseña.
  - `app/usuarios/actions.ts`: crear y editar en transacción. Correo duplicado: "Ya existe un usuario con ese correo". No permitir quitar el rol al último administrador. Nunca devolver la contraseña en `valores` ni enviar el hash al navegador.
  - Enlace "Usuarios" en `app/layout.tsx`.
  - `tests/usuario.test.ts` para las validaciones.
- **Nota:** la pantalla queda restringida al administrador en TI-16.3.
- **Criterios:** PA-01.1, PA-01.3
- **Commit:** `TI-01.5: gestión de usuarios con rol y empresas asignadas`
- **PR:** "HU-01: Usuarios, roles y empresas asignadas" → revisor **Sebastián**

### TI-16.1 – Token JWT y endpoint de login
- **Responsable:** Justin · **Rama:** `feature/HU-16-autenticacion` · **Requiere:** TI-01.4 (si HU-01 no está en `main`, crear la rama desde `origin/feature/HU-01-usuarios`)
- **Hacer:**
  - `lib/auth/token.ts`: `firmarToken({ id })` y `verificarToken(token)` con `jose`, HS256 y `algorithms: ["HS256"]` al verificar. El id del usuario va en `sub`. La duración sale de `JWT_EXPIRES_IN` ("8h" por defecto). Si `JWT_SECRET` falta o tiene menos de 32 caracteres, lanza un error claro. El resultado distingue válido, expirado (`errors.JWTExpired`) e inválido. Este archivo no debe importar Prisma ni bcryptjs, porque lo usa el middleware.
  - `lib/api/respuestas.ts`: `respuestaError(estado, codigo, mensaje, motivos?)` con el formato de C.5.
  - `app/api/v1/auth/login/route.ts`: valida con Zod, busca por correo en minúsculas y compara el hash. Mismo mensaje si falla el correo o la contraseña.
  - `tests/token.test.ts`: firma y verifica, token vencido, token alterado, token firmado con otra clave, secreto corto.
- **Criterios:** PA-16.1
- **Commit:** `TI-16.1: token JWT con expiración y endpoint de login`

### TI-14.1 – Motor del resumen
- **Responsable:** Sebastián · **Rama:** `feature/HU-14-resumen` · **Requiere:** TI-13.1
- **Hacer:** `lib/calculo/resumen.ts` con `construirResumen(presupuesto)` según C.3 y C.1, incluido en `calcularPresupuesto`. `tests/resumen.test.ts`: casos 1 y 2, h = 1 (crecimiento `null`), unidades 0 (precio `null`), empate en la línea líder.
- **Criterios:** PA-14.2, PA-14.3 (motor)
- **Commit:** `TI-14.1: indicadores del resumen del presupuesto`

### TI-12.2 – Tabla de distribución por línea
- **Responsable:** Francisco · **Rama:** `feature/HU-12-distribucion` · **Requiere:** TI-12.1 · **Cierra la historia**
- **Hacer:**
  - `lib/escenarios/calcular.ts`: `obtenerCalculo(escenarioId)` carga el escenario con empresa, ventas y líneas de primer nivel (`parentId: null`, ordenadas por `orden`), llama a `calcularPresupuesto` y devuelve `{ escenario, resultado }`, o `null` si no existe. Las pantallas y la API usarán **esta misma función**. No la mezcles con código de sesión.
  - Cambiar `app/escenarios/[escenarioId]/resultados/page.tsx` para usarla. Todo lo que ya se muestra debe seguir igual.
  - Componente `TablaDistribucion.tsx` en la misma carpeta: una fila por línea, una columna por período, totales y la etiqueta "Cuadra" o "No cuadra". Los períodos no válidos muestran "—".
- **Criterios:** PA-12.1, PA-12.2, PA-12.3 (en pantalla con los datos del seed)
- **Commit:** `TI-12.2: tabla de distribución de unidades por línea`
- **PR:** "HU-12: Distribuir unidades por línea" → revisor **Justin**

### TI-16.2 – Protección de los endpoints
- **Responsable:** Justin · **Rama:** `feature/HU-16-autenticacion` · **Requiere:** TI-16.1
- **Hacer:**
  - `lib/api/autenticar.ts`: `autenticar(request)` lee `Authorization: Bearer`, verifica el token y carga de la base el usuario con su rol y empresas **actuales**. Así, un cambio de permisos vale de inmediato. Un usuario eliminado recibe 401.
  - `exigirEmpresa(usuario, empresaId)` responde 403 usando `puedeVerEmpresa`.
  - `app/api/v1/empresas/route.ts` (`GET /empresas`) con `filtroEmpresas`, como primer endpoint protegido.
  - `tests/autenticar.test.ts`: sin cabecera, esquema distinto de Bearer, vencido ("Token expirado") y usuario inexistente. Prisma se simula con `vi.mock`.
- **Comprobar a mano** con el seed: sin token → 401; gerente → solo Calzados Andinos; administrador → todas. Para el vencimiento, usar temporalmente `JWT_EXPIRES_IN="5s"` en `.env`.
- **Criterios:** PA-16.2 (CP-13), PA-16.3 (parte de la API), PA-01.2
- **Commit:** `TI-16.2: protección de la API con token y acceso por empresa`

### TI-23.1 – Motor de subcategorías
- **Responsable:** Sebastián · **Rama:** `feature/HU-23-subcategorias` · **Requiere:** TI-14.1
- **Hacer:**
  - En `presupuesto.ts`: si una línea tiene subcategorías, repartir sus unidades con `repartirConRemanente`, valorar cada una con su precio y sumar. Agregar el control "Subcategorías de <línea> = unidades de la línea".
  - Bloquear si las subcategorías de una línea no suman 100 % (`SUBCATEGORIAS_INCOMPLETAS`: "Las subcategorías de «Damas» suman 95 % y deben sumar exactamente 100 %.") o si su remanente es negativo. Se muestran todos los motivos a la vez. La clave de React en la lista de motivos no puede ser solo el código, porque puede repetirse: avisa a Francisco para TI-23.2.
  - `tests/subcategorias.test.ts`: caso 3 completo; línea sin subcategorías igual al caso 1; suma distinta de 100 % en dos líneas a la vez; remanente negativo.
- **Criterios:** PA-23.1, PA-23.2, PA-23.3 (motor)
- **Commit:** `TI-23.1: distribución y ventas brutas por subcategoría`

### TI-13.2 – Tabla de ventas brutas
- **Responsable:** Francisco · **Rama:** `feature/HU-13-ventas-brutas` · **Requiere:** TI-13.1 y HU-12 en `main` · **Cierra la historia**
- **Hacer:** `TablaVentasBrutas.tsx` en la pantalla de resultados: línea, precio, ventas por período y total, con fila de totales, moneda de la empresa y etiqueta del control de cuadre. Si la tabla es ancha (h = 12), que se desplace dentro de su contenedor.
- **Criterios:** PA-13.1 (152 262,00), PA-13.2 (15 210,50), PA-13.3
- **Commit:** `TI-13.2: tabla de ventas brutas por línea y período`
- **PR:** "HU-13: Calcular ventas brutas" → revisor **Justin**

### TI-16.3 – Inicio de sesión en la web
- **Responsable:** Justin · **Rama:** `feature/HU-16-autenticacion` · **Requiere:** TI-16.2 y HU-01 en `main` · **Cierra la historia**
- **Por qué:** sin esto, cualquiera que abra la web podría crear usuarios o ver empresas ajenas (RNF-04).
- **Hacer:**
  - `app/login/page.tsx` y su action: mismas credenciales y mismo token, guardado en una cookie `httpOnly`, `sameSite: "lax"`, `secure` en producción y con la misma duración. El gerente ve el mensaje de C.4 y no entra. Botón "Cerrar sesión" y nombre del usuario en la cabecera.
  - `middleware.ts`: redirige a `/login` si la cookie falta, venció o no es válida. Excluye `/login`, `/api/v1` y los archivos estáticos. Es solo el primer filtro.
  - `lib/auth/sesion.ts`: `exigirSesion()`, `exigirAdministrador()` y `exigirAccesoEmpresa(empresaId)`, que leen al usuario de la base.
  - **Usar esas funciones en todas las páginas, layouts y Server Actions**: empresas, escenarios, históricos, líneas, resultados, historial si existe y usuarios. Una Server Action se puede llamar sin pasar por la pantalla, así que cada una verifica por su cuenta. En las que reciben `escenarioId`, buscar primero su empresa.
  - La lista de empresas usa `filtroEmpresas`. `crearEmpresa` asigna la empresa al analista que la crea, en la misma transacción.
- **Comprobar a mano:** sin sesión → `/login`; analista sin una empresa asignada → no la ve en la lista ni al escribir su URL; analista en `/usuarios` → rechazado; gerente → no entra.
- **Criterios:** refuerza PA-01.2 y RNF-04
- **Commit:** `TI-16.3: inicio de sesión web y control de acceso por empresa`
- **PR:** "HU-16: Autenticación por token" → revisor **Francisco**

### TI-14.2 – Pantalla del resumen
- **Responsable:** Francisco · **Rama:** `feature/HU-14-resumen` · **Requiere:** TI-14.1 y HU-13 en `main` · **Cierra la historia**
- **Hacer:** `app/escenarios/[escenarioId]/resumen/page.tsx` y su pestaña "Resumen". Muestra ventas brutas totales, unidades totales, precio promedio ("38,45 USD por par": usa la unidad de la empresa, sin inventar singulares si no es seguro), crecimiento, línea líder, ecuación, unidades por línea, ventas brutas por período y el estado de **cada** control de cuadre. Si el cálculo está bloqueado, muestra los motivos igual que Resultados; extrae ese bloque a un componente común. Si HU-16 ya está en `main`, protege la página con `exigirAccesoEmpresa`.
- **Criterios:** PA-14.1, PA-14.2, PA-14.3
- **Commit:** `TI-14.2: pantalla de resumen del presupuesto con indicadores`
- **PR:** "HU-14: Resumen del presupuesto" → revisor **Justin**
- **Coordinar:** si HU-14 y HU-16 se integran casi a la vez, quien integre segundo comprueba que `/resumen` quedó protegida.

### TI-17.2 – Endpoints de consulta
- **Responsable:** Justin · **Rama:** `feature/HU-17-endpoints` · **Requiere:** TI-17.1, HU-14 y HU-16 en `main` · **Cierra la historia**
- **Hacer:**
  - Route Handlers para `/empresas/{id}/escenarios` y `/escenarios/{id}/proyeccion`, `/presupuesto` y `/resumen`. Orden en cada uno: autenticar → validar id → comprobar que existe (404) → comprobar acceso (403) → calcular con `obtenerCalculo` → 200 o 422.
  - `lib/api/serializar.ts`: funciones puras que convierten el resultado del motor al JSON de C.5. `subcategorias` se llena desde el motor y es `[]` cuando no hay.
  - `tests/serializar.test.ts`: caso 1 con todos sus valores, caso 2, e importes como texto con 2 decimales.
  - Comprobar que las respuestas reales coinciden con el OpenAPI y corregir el que esté mal. Probar todo desde `/api/v1/docs`.
  - `docs/pruebas-api.md`: comandos y respuestas reales de login, caso 1, 401 (CP-13), 403 (CP-14: gerente con la Empresa Ficticia), 404 y 422. No pegues tokens reales.
- **Criterios:** PA-17.1, PA-17.2, PA-17.3, RNF-03 (menos de 2 segundos)
- **Commit:** `TI-17.2: endpoints de consulta de escenarios, proyección, presupuesto y resumen`
- **PR:** "HU-17: Endpoints de consulta documentados" → revisor **Sebastián**

### TI-23.2 – Pantalla de subcategorías
- **Responsable:** Francisco · **Rama:** `feature/HU-23-subcategorias` · **Requiere:** TI-23.1, HU-14 y HU-16 en `main` · **Cierra la historia**
- **Cuidado, esto rompe datos si se olvida:** hoy `guardarLineas` borra todas las líneas del escenario que no vienen en la tabla. Con subcategorías guardadas, **las borraría**. Agrega `parentId: null` en sus tres consultas de lista y borrado, y también en `lineas/page.tsx`. Una línea nunca debe poder editarse con el id de otra que no sea de primer nivel.
- **Hacer:**
  - `app/escenarios/[escenarioId]/lineas/[lineaId]/page.tsx` con su action: tabla editable de subcategorías (nombre, participación, precio, orden), total en vivo y guardado en transacción. Reutiliza la validación `lineasSchema`. Verifica que la línea pertenece al escenario y es de primer nivel: solo hay dos niveles. Guardar vacío elimina las subcategorías. Protege la página y la action con `exigirAccesoEmpresa`.
  - En la tabla de líneas: enlace "Subcategorías (n)" en las líneas guardadas y la nota "Con subcategorías, el precio de la categoría no se usa".
  - `obtenerCalculo` pasa también las subcategorías al motor.
  - Resultados y ventas brutas: filas hijas con sangría bajo su categoría.
  - Seed: escenario "Caso 3 – Subcategorías" en Calzados Andinos.
  - Verificar que Duplicar copia las subcategorías y que al editar la copia el original no cambia.
- **Criterios:** PA-23.1, PA-23.2 (167 / 279 / 112 y 21 750,00), PA-23.3
- **Commit:** `TI-23.2: registro y detalle de subcategorías por categoría`
- **PR:** "HU-23: Subcategorías con participación y precio propio" → revisor **Justin**, que además comprueba el caso 3 en `/presupuesto` (154 026,00)

### TI-00.3 – Cierre del Sprint 2
- **Responsable:** Sebastián · **Rama:** `feature/TI-00-cierre-sprint2` · **Requiere:** todas las historias en `main`; si HU-23 pasó al Sprint 3, anotarlo así
- **Hacer:** `docs/SPRINT2_EVIDENCIAS.md` con:
  - Tabla de los criterios PA de HU-01, 12, 13, 14, 16, 17 y 23, con cómo se comprobó y su estado real, y los casos CP-04, 05, 08, 09, 13 y 14.
  - Definición de Hecho, lista de PR con autor y revisor, y resultado de `npm test` y `npm run build`.
  - Supuestos tomados, para validarlos con el Product Owner.
  - Registro por fechas sacado de `git log --format="%h %an %ad %s" --date=short`. **Sin inventar avances ni fechas.** Anotar que el sprint se replanificó del 28/12 al 01/01 por las vacaciones.
  - Guion de la Review de 10 minutos: Francisco muestra usuarios, líneas, ventas y resumen; Sebastián, el motor y las pruebas; Justin, la API con 401, 403 y el caso 1. La fecha queda por definir.
  - Lista de capturas para el documento.
  - Probar la instalación desde cero siguiendo el README.
- **Commit:** `TI-00.3: evidencias, verificación y guion de la Review del Sprint 2`
- **PR:** "TI-00.3: Cierre del Sprint 2" → revisor **Francisco**
