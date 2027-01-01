# Manual técnico de ProyecSales

## 1. Introducción y objetivos

ProyecSales es un sistema para elaborar presupuestos de ventas por mínimos cuadrados. Permite administrar empresas, escenarios, ventas históricas y líneas de producto; calcular la ecuación `Y = a + bX`; proyectar períodos futuros; consultar resultados mediante una API y utilizar una aplicación Android.

Este manual describe la arquitectura, el modelo de datos, el desarrollo, las interfaces, la API, la instalación y el despliegue. Los detalles operativos de uso para usuarios finales se encuentran en `docs/MANUAL_USUARIO.md`.

Objetivos técnicos:

- Mantener una única fuente de cálculo para la web y la API.
- Proteger datos y operaciones mediante autenticación JWT y control de acceso por empresa.
- Conservar cálculos inmutables y un historial verificable.
- Publicar la web y la API en HTTPS y distribuir un APK firmado.
- Permitir consulta en Android sin duplicar la lógica de cálculo en la aplicación.

## 2. Arquitectura

ProyecSales utiliza Next.js 15 con App Router, PostgreSQL mediante Prisma 6 y una aplicación Android con Kotlin y Jetpack Compose.

```mermaid
flowchart LR
    U[Usuarios web] --> N[Next.js 15 / React 19]
    A[Aplicación Android] -->|HTTPS /api/v1| N
    N -->|Prisma| P[(PostgreSQL)]
    N -->|JWT y control de acceso| S[Sesión y autorización]
    N --> C[calcularPresupuesto]
    C --> P
    R[Render] --> N
    R --> P
```

### Componentes principales

- `app/`: páginas, layouts, Server Actions y rutas de API.
- `lib/calculo/`: motor de mínimos cuadrados, proyección, redondeo y registro de cálculos.
- `lib/datos/`: consultas, bitácora, cálculos y operaciones sobre datos.
- `lib/auth/` y `lib/api/`: sesión, JWT, autenticación, serialización y contrato OpenAPI.
- `prisma/`: esquema y migraciones de PostgreSQL.
- `movil/app/`: aplicación Android organizada por pantallas, ViewModels, repositorios y servicios API.
- `docs/`: documentación técnica, modelo de datos, despliegue y pruebas.

La aplicación móvil no calcula presupuestos ni modifica datos: consume las respuestas de la API y usa Room/DataStore para caché y sesión.

## 3. Diagrama de clases y modelo de datos

El modelo completo y sus restricciones están en `docs/modelo-datos.md`. Las entidades centrales son:

```mermaid
classDiagram
    Empresa "1" --> "0..*" Escenario
    Escenario "1" --> "0..*" VentaHistorica
    Escenario "1" --> "0..*" LineaProducto
    Escenario "1" --> "0..*" Calculo
    Calculo "1" --> "0..*" CalculoHistorico
    Calculo "1" --> "0..*" CalculoLinea
    Calculo "1" --> "0..*" CalculoPeriodo
    Usuario "1" --> "0..*" UsuarioEmpresa
    Empresa "1" --> "0..*" UsuarioEmpresa

    class Empresa {
      +String id
      +String nombre
      +String unidadMedida
      +String moneda
    }
    class Escenario {
      +String id
      +String nombre
      +String tipoPeriodo
      +Int horizonte
    }
    class Calculo {
      +String id
      +Int numero
      +Boolean vigente
      +String metodo
      +Decimal a
      +Decimal b
      +String ecuacion
      +Decimal total
    }
    class Usuario {
      +String id
      +String correo
      +String rol
    }
```

Los cálculos son inmutables. Cuando cambian los datos se crea un cálculo nuevo y el anterior queda en historial. La huella SHA-256 evita guardar cálculos duplicados para los mismos datos.

El esquema Prisma se encuentra en `prisma/schema.prisma`. Las migraciones se mantienen en `prisma/migrations/`.

## 4. Desarrollo de los sprints

El proyecto se desarrolló por historias y tareas con ramas independientes y Pull Requests hacia `main`.

- Sprint 1: arquitectura, empresas, escenarios, históricos, líneas de producto, cálculo de mínimos cuadrados y proyección.
- Sprint 2: autenticación, API REST, roles, asignación de empresas, bitácora y mejoras de cálculo.
- Sprint 3: aplicación Android, gráfico web, R², publicación en Render, API pública, APK firmado y documentación.

Las reglas de ramas, responsables y commits están en `SPRINT3_EJECUCION.md` y `README.md`. Los desarrolladores no integran PR: Sebastián revisa, aprueba e integra mediante merge commit.

## 5. Diseño de interfaces

La web usa Next.js con React 19 y CSS global/CSS Modules. Las interfaces principales permiten:

- iniciar sesión;
- listar empresas y escenarios;
- administrar históricos y líneas de producto;
- consultar resultados, resumen y historial de cálculos;
- administrar usuarios y asignaciones;
- revisar actividad y bitácora.

La aplicación Android usa Kotlin, Jetpack Compose y Material 3. La navegación está basada en pantallas Compose y ViewModels con `StateFlow`. Los datos se obtienen a través de repositorios que encapsulan Retrofit y caché Room.

### Accesibilidad y estados

Las pantallas deben mostrar estados de carga, datos vacíos, errores de red y errores de autorización sin exponer contraseñas o tokens. La app permite consultar datos guardados cuando no hay conexión.

## 6. API

La API base publicada es `https://proyecsales.onrender.com/api/v1/`. El contrato OpenAPI está disponible en `/api/v1/docs` y `/api/v1/openapi.json`.

### Autenticación

`POST /auth/login`

- Entrada: `{ "correo": "...", "contrasena": "..." }`.
- Respuesta `200`: token JWT, duración y datos públicos del usuario.
- Sin credenciales válidas: `401 NO_AUTENTICADO`.

Las rutas protegidas reciben `Authorization: Bearer <token>`.

### Recursos principales

| Método | Ruta | Uso |
|---|---|---|
| GET | `/empresas` | Empresas asignadas al usuario |
| GET | `/empresas/{id}/escenarios` | Escenarios de una empresa asignada |
| GET | `/escenarios/{id}/proyeccion` | Proyección y R² |
| GET | `/escenarios/{id}/presupuesto` | Líneas, totales por período y ventas |
| GET | `/escenarios/{id}/resumen` | Resumen del presupuesto |

Los parámetros de ruta son identificadores de texto (`cuid`). Los importes monetarios se devuelven como texto para evitar pérdida de precisión.

### Códigos de error

| Código HTTP | Código de aplicación | Significado |
|---|---|---|
| 400 | `DATOS_INVALIDOS` | Identificador o cuerpo inválido |
| 401 | `NO_AUTENTICADO` | Token ausente, inválido o vencido |
| 403 | `SIN_ACCESO` | Empresa no asignada |
| 404 | `NO_ENCONTRADO` | Recurso inexistente |
| 422 | `CALCULO_BLOQUEADO` | El cálculo no puede completarse; incluye `motivos` |

Ejemplo de estructura de error:

```json
{
  "error": {
    "codigo": "NO_AUTENTICADO",
    "mensaje": "Token requerido"
  }
}
```

Los ejemplos de uso y pruebas manuales están en `docs/pruebas-api.md`.

## 7. Instalación y despliegue

### Requisitos web

- Git.
- Node.js 20 o superior.
- Docker Desktop para PostgreSQL local.
- Cuenta de Render para el despliegue.

### Ejecución local

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d
npx prisma migrate dev
npx prisma generate
npm run dev
```

No ejecute `npm run db:seed` sin confirmar que desea reemplazar los datos de ejemplo.

### Variables web

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión PostgreSQL |
| `JWT_SECRET` | Firma de tokens; mínimo 32 caracteres |
| `JWT_EXPIRES_IN` | Duración del token, por ejemplo `8h` |
| `RENDER_EXTERNAL_URL` | URL pública del servicio, sin barra final |
| `NODE_VERSION` | Versión de Node usada por Render |

Los archivos `.env`, claves y datos de firma no se incluyen en Git.

### Despliegue

El Blueprint de Render usa `render.yaml`. Render ejecuta las migraciones y el build antes de iniciar el servicio. La URL publicada actual es `https://proyecsales.onrender.com`.

### Aplicación Android

Desde `movil/`:

```powershell
.\gradlew.bat testDebugUnitTest assembleDebug
```

Para `release`, configure `movil/keystore.properties` fuera del control de Git y `api.url.release` en `movil/gradle.properties`. La URL release debe usar HTTPS y terminar en `/api/v1/`.

### Problemas comunes

- Redirección a `localhost:10000`: configure `RENDER_EXTERNAL_URL`.
- Login fallido por secretos: revise `JWT_SECRET`.
- Duración inválida: use el formato `<numero><s|m|h|d>`.
- Error de base de datos: revise `DATABASE_URL` y los logs de Render.
- Fallo de migración: revise el estado de las migraciones antes de volver a desplegar.
- `assembleRelease` sin dirección pública: configure `api.url.release`.

## 8. Anexos

### Comandos de verificación

Web y API:

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```

Aplicación Android:

```powershell
cd movil
.\gradlew.bat testDebugUnitTest assembleDebug
```

### Documentos relacionados

- `README.md`: objetivos, stack y flujo de trabajo.
- `SPRINT3_EJECUCION.md`: tareas, responsables y criterios.
- `docs/modelo-datos.md`: modelo y explicación de cálculos.
- `docs/decisiones-tecnicas.md`: decisiones de arquitectura.
- `docs/despliegue.md`: publicación en Render.
- `docs/pruebas-api.md`: pruebas manuales de API.
- `docs/MANUAL_USUARIO.md`: instrucciones para usuarios finales.

### Estado de cierre

Las secciones dependientes de tareas terminadas se consideran documentadas a partir del código y la publicación disponible. Si una prueba física o una evidencia externa no se realizó, debe registrarse como pendiente en las pruebas de sistema y no presentarse como completada.
