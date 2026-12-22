# Modelo de datos

Modelo definido en [`prisma/schema.prisma`](../prisma/schema.prisma) (Prisma 6 y PostgreSQL).

## Diagrama entidad-relación

```mermaid
erDiagram
    EMPRESA ||--o{ ESCENARIO : tiene
    ESCENARIO ||--o{ VENTA_HISTORICA : registra
    ESCENARIO ||--o{ LINEA_PRODUCTO : contiene
    LINEA_PRODUCTO |o--o{ LINEA_PRODUCTO : "se divide en"

    EMPRESA {
        string id PK
        string nombre
        string nombreNormalizado UK
        string unidadMedida
        string moneda
        datetime createdAt
        datetime updatedAt
    }
    ESCENARIO {
        string id PK
        string empresaId FK
        string nombre
        string tipoPeriodo
        int horizonte
        datetime createdAt
        datetime updatedAt
    }
    VENTA_HISTORICA {
        string id PK
        string escenarioId FK
        int x
        string etiqueta "opcional"
        int unidades
    }
    LINEA_PRODUCTO {
        string id PK
        string escenarioId FK
        string nombre
        decimal participacion
        decimal precio
        int orden
        string parentId FK "opcional"
    }
    USUARIO {
        string id PK
        string email UK
        string nombre
        string passwordHash
        string rol
        datetime createdAt
    }
```

`USUARIO` no tiene relaciones todavía: queda reservada para la autenticación del Sprint 2.

## Entidades

En la columna "Restricción", **BD** indica lo que garantiza la base de datos y **App** lo que valida la aplicación (Zod) en las tareas de cada historia.

### Empresa (`empresa`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `nombre` | String | BD: obligatorio | Nombre tal como lo escribe el usuario |
| `nombreNormalizado` | String | BD: obligatorio, único | Nombre en minúsculas y sin espacios sobrantes, para detectar duplicados |
| `unidadMedida` | String | BD: obligatorio | Unidad en que se miden las ventas, p. ej. "pares" |
| `moneda` | String | BD: por defecto `USD` | Moneda de los precios |
| `createdAt` | DateTime | BD: por defecto, fecha actual | Fecha de creación |
| `updatedAt` | DateTime | Prisma: automático | Fecha de la última modificación |

### Escenario (`escenario`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `empresaId` | String | BD: clave foránea a `empresa`, borrado en cascada | Empresa dueña del escenario |
| `nombre` | String | BD: único junto con `empresaId` | Nombre del escenario |
| `tipoPeriodo` | String | App: `SEMANAL`, `MENSUAL`, `TRIMESTRAL` o `ANUAL` | Duración de cada período |
| `horizonte` | Int | BD: por defecto 3. App: de 1 a 12 | Número de períodos que se proyectan |
| `createdAt` | DateTime | BD: por defecto, fecha actual | Fecha de creación |
| `updatedAt` | DateTime | Prisma: automático | Fecha de la última modificación |

### VentaHistorica (`venta_historica`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `escenarioId` | String | BD: clave foránea a `escenario`, borrado en cascada | Escenario al que pertenece |
| `x` | Int | BD: único junto con `escenarioId`. App: consecutivo desde 1 | Número de período (X de la recta) |
| `etiqueta` | String | Opcional | Texto del período, p. ej. "Enero"; si está vacío se muestra "Período X" |
| `unidades` | Int | BD: obligatorio. App: mayor o igual que 0 | Unidades vendidas (Y de la recta) |

### LineaProducto (`linea_producto`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `escenarioId` | String | BD: clave foránea a `escenario`, borrado en cascada | Escenario al que pertenece |
| `nombre` | String | BD: obligatorio. App: único en el escenario | Nombre de la línea |
| `participacion` | Decimal | App: mayor que 0, hasta 100, máximo 2 decimales | Porcentaje de las ventas |
| `precio` | Decimal | App: mayor que 0, máximo 2 decimales | Precio unitario en USD |
| `orden` | Int | BD: obligatorio | Posición en la tabla |
| `parentId` | String | BD: opcional, clave foránea a `linea_producto`, borrado en cascada | Línea padre |

### Usuario (`usuario`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `email` | String | BD: obligatorio, único | Correo de acceso |
| `nombre` | String | BD: obligatorio | Nombre de la persona |
| `passwordHash` | String | BD: obligatorio | Hash de la contraseña; nunca se guarda la contraseña |
| `rol` | String | App: `ADMINISTRADOR`, `ANALISTA` o `GERENTE` | Rol en el sistema |
| `createdAt` | DateTime | BD: por defecto, fecha actual | Fecha de creación |

## Subcategorías: `parentId`

`parentId` (el "id_padre") relaciona una línea de producto con otra de la misma tabla. Así se representa una jerarquía sin crear una tabla nueva:

- `parentId = null`: línea del nivel principal, p. ej. "Damas". En el Sprint 1 todas las líneas son de este nivel.
- `parentId = <id de Damas>`: subcategoría de "Damas", p. ej. "Botas". Se usará en la HU-23 del Sprint 2.

En Prisma es la autorrelación `Subcategorias`: `padre` devuelve la línea superior y `hijos`, sus subcategorías.

Reglas que hay que tener en cuenta:

- **Supuesto:** al eliminar una línea padre se eliminan también sus subcategorías.
- Al duplicar un escenario, cada `parentId` se reasigna al id de la línea copiada; si no, la copia apuntaría al escenario original.
- La base de datos no comprueba que padre e hijo sean del mismo escenario; debe validarlo la aplicación.

## Decisiones

- **Sin `enum`:** se heredó de la versión con SQLite y se mantiene para no cambiar el código; los valores permitidos están en [`lib/constantes.ts`](../lib/constantes.ts).
- **`Decimal` y nunca `Float`:** evita los errores de coma flotante en participaciones y precios.
- **Borrado en cascada:** al eliminar una empresa se eliminan sus escenarios, y con ellos sus ventas históricas y líneas.
