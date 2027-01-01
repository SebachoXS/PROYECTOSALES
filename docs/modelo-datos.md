# Modelo de datos

Modelo definido en [`prisma/schema.prisma`](../prisma/schema.prisma) (Prisma 6 y PostgreSQL 16).

La base guarda tres tipos de información:

1. **Datos de trabajo:** empresas, escenarios, ventas históricas y líneas de producto. Son los que el usuario edita.
2. **Cálculos:** cada resultado de mínimos cuadrados con una copia de los datos que usó y todos sus resultados (sumatorias, a, b, ecuación, interpretación, proyección por período, total y advertencias). Un cálculo guardado no se modifica nunca.
3. **Bitácora:** cada cambio que se hace, con los valores anteriores y nuevos. Si se elimina algo, la bitácora guarda una copia completa.

## Diagrama entidad-relación

```mermaid
erDiagram
    EMPRESA ||--o{ ESCENARIO : tiene
    ESCENARIO ||--o{ VENTA_HISTORICA : registra
    ESCENARIO ||--o{ LINEA_PRODUCTO : contiene
    LINEA_PRODUCTO |o--o{ LINEA_PRODUCTO : "se divide en"
    ESCENARIO ||--o{ CALCULO : "guarda"
    CALCULO ||--|{ CALCULO_HISTORICO : "usó"
    CALCULO ||--|{ CALCULO_LINEA : "usó"
    CALCULO ||--|{ CALCULO_PERIODO : "proyecta"
    USUARIO ||--o{ USUARIO_EMPRESA : "tiene asignada"
    EMPRESA ||--o{ USUARIO_EMPRESA : "asignada a"

    EMPRESA {
        string id PK
        string nombre
        string nombreNormalizado UK
        string unidadMedida
        string moneda
        timestamptz createdAt
        timestamptz updatedAt
    }
    ESCENARIO {
        string id PK
        string empresaId FK
        string nombre
        string tipoPeriodo
        int horizonte
        string tipoCoeficientes "CALCULADOS o MANUALES"
        decimal aManual "14,4, opcional"
        decimal bManual "14,4, opcional"
        timestamptz createdAt
        timestamptz updatedAt
    }
    VENTA_HISTORICA {
        string id PK
        string escenarioId FK
        int x
        string etiqueta "opcional"
        int unidades
        timestamptz createdAt
        timestamptz updatedAt
    }
    LINEA_PRODUCTO {
        string id PK
        string escenarioId FK
        string nombre
        decimal participacion "5,2"
        decimal precio "12,2"
        int orden
        string parentId FK "opcional"
        timestamptz createdAt
        timestamptz updatedAt
    }
    CALCULO {
        string id PK
        string escenarioId FK
        int numero
        boolean vigente
        string origen
        string huella
        string metodo
        int paso
        string tipoPeriodo
        int horizonte
        string unidadMedida
        string moneda
        int n
        decimal sumX
        decimal sumY
        decimal sumX2
        decimal sumXY
        decimal a "65,30"
        decimal b "65,30"
        string tipoCoeficientes
        string ecuacion
        string interpretacion
        decimal total
        int periodosValidos
        string_array advertencias
        timestamptz createdAt
    }
    CALCULO_HISTORICO {
        string id PK
        string calculoId FK
        int x
        int xCentrada
        string etiqueta
        int unidades
        decimal x2
        decimal xy
    }
    CALCULO_LINEA {
        string id PK
        string calculoId FK
        int orden
        string nombre
        decimal participacion
        decimal precio
    }
    CALCULO_PERIODO {
        string id PK
        string calculoId FK
        int x
        int xCentrada
        decimal valorExacto "65,30"
        decimal unidades
        boolean valida
    }
    BITACORA {
        string id PK
        timestamptz fecha
        string accion
        string entidad
        string entidadId
        string empresaId "sin FK"
        string escenarioId "sin FK"
        string descripcion
        json datos
        string usuarioId "Sprint 2"
    }
    USUARIO {
        string id PK
        string email UK
        string nombre
        string passwordHash
        string rol
        timestamptz createdAt
        timestamptz updatedAt
    }
    USUARIO_EMPRESA {
        string usuarioId PK,FK
        string empresaId PK,FK
    }
```

`BITACORA` no tiene claves foráneas a propósito, para que sus registros sigan existiendo cuando se elimina la empresa o el escenario. `USUARIO` se relacionará con la bitácora (`usuarioId`) cuando llegue la autenticación del Sprint 2.

## Cómo se guardan los cálculos

Los cálculos se guardan automáticamente; el usuario no tiene que pulsar nada. Cada vez que se guarda algo que cambia el resultado, en la misma transacción se ejecuta `registrarCalculo` ([`lib/datos/calculos.ts`](../lib/datos/calculos.ts)). Eso pasa al guardar ventas o líneas, al editar el escenario (horizonte), al cambiar la unidad de la empresa y al duplicar un escenario. La función hace lo siguiente:

1. Bloquea la fila del escenario (`SELECT … FOR UPDATE`). Así, dos guardados simultáneos no crean dos cálculos vigentes.
2. Prepara el cálculo con los datos actuales ([`lib/calculo/registro.ts`](../lib/calculo/registro.ts), función pura y probada).
3. Según la situación:
   - **Faltan datos** (CP-11 o CP-12): ningún cálculo queda vigente. Los anteriores se conservan en el historial.
   - **Misma huella que el vigente:** no guarda nada. La huella es un SHA-256 de los datos de entrada.
   - **Los datos vuelven a ser los de un cálculo anterior:** reactiva ese cálculo en lugar de duplicarlo.
   - **En cualquier otro caso:** guarda un cálculo nuevo con el siguiente número, lo marca como vigente, deja el anterior como historial y lo anota en la bitácora.

La pantalla de Resultados muestra el cálculo **guardado**; ya no calcula en memoria. Con `?calculo=<id>` muestra uno anterior. El historial de cada escenario está en `/escenarios/<id>/calculos` y la bitácora en `/actividad`.

`origen` indica qué generó el cálculo:

| Origen | Cuándo |
|---|---|
| `INICIAL` | Datos de ejemplo (seed) |
| `HISTORICOS` | Al guardar las ventas históricas |
| `LINEAS` | Al guardar las líneas de producto |
| `ESCENARIO` | Al editar el escenario (p. ej. el horizonte o los coeficientes) |
| `EMPRESA` | Al cambiar la unidad de medida de la empresa |
| `DUPLICADO` | Al duplicar un escenario |
| `CONSULTA` | Al abrir Resultados de un escenario que tenía datos pero aún no tenía cálculo guardado |
| `METODO` | Al abrir Resultados de un escenario cuyo cálculo vigente se hizo con el método anterior |

## Entidades

En la columna "Restricción", **BD** indica lo que garantiza la base de datos (incluidas las restricciones `CHECK`) y **App**, lo que valida además la aplicación (Zod).

### Empresa (`empresa`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `nombre` | String | BD: no vacío | Nombre tal como lo escribe el usuario |
| `nombreNormalizado` | String | BD: único | Nombre en minúsculas y sin espacios sobrantes, para detectar duplicados |
| `unidadMedida` | String | BD: no vacío | Unidad en que se miden las ventas, p. ej. "pares" |
| `moneda` | String | BD: `USD` | Moneda de los precios |
| `createdAt` / `updatedAt` | timestamptz | BD / Prisma: automáticos | Fechas de creación y de última modificación |

### Escenario (`escenario`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `empresaId` | String | BD: clave foránea a `empresa`, borrado en cascada | Empresa dueña del escenario |
| `nombre` | String | BD: no vacío, único junto con `empresaId` | Nombre del escenario |
| `tipoPeriodo` | String | BD: `SEMANAL`, `MENSUAL`, `TRIMESTRAL` o `ANUAL` | Duración de cada período |
| `horizonte` | Int | BD: de 1 a 12, por defecto 3 | Número de períodos que se proyectan |
| `tipoCoeficientes` | String | BD: `CALCULADOS` (por defecto) o `MANUALES` | De dónde salen a y b: mínimos cuadrados o escritos por el analista |
| `aManual` / `bManual` | Decimal(14,4) | BD: obligatorios con `MANUALES`. App: hasta 4 decimales; null con `CALCULADOS` | Coeficientes escritos por el analista |
| `createdAt` / `updatedAt` | timestamptz | Automáticos | Fechas |

### VentaHistorica (`venta_historica`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `escenarioId` | String | BD: clave foránea a `escenario`, borrado en cascada | Escenario al que pertenece |
| `x` | Int | BD: ≥ 1, único junto con `escenarioId`. App: consecutivo desde 1 | Número de período (X de la recta) |
| `etiqueta` | String | Opcional | Texto del período, p. ej. "Enero"; si está vacío se muestra "Período X" |
| `unidades` | Int | BD: ≥ 0 | Unidades vendidas (Y de la recta) |
| `createdAt` / `updatedAt` | timestamptz | Automáticos | Fechas |

### LineaProducto (`linea_producto`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `escenarioId` | String | BD: clave foránea a `escenario`, borrado en cascada | Escenario al que pertenece |
| `nombre` | String | BD: no vacío. App: único en el escenario | Nombre de la línea |
| `participacion` | Decimal(5,2) | BD: > 0 y ≤ 100, 2 decimales | Porcentaje de las ventas |
| `precio` | Decimal(12,2) | BD: > 0, 2 decimales. App: ≤ 1 000 000 000 | Precio unitario en USD |
| `orden` | Int | BD: ≥ 1 | Posición en la tabla |
| `parentId` | String | BD: opcional, clave foránea a `linea_producto`, borrado en cascada | Línea padre |
| `createdAt` / `updatedAt` | timestamptz | Automáticos | Fechas |

### Calculo (`calculo`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `escenarioId` | String | BD: clave foránea, borrado en cascada | Escenario calculado |
| `numero` | Int | BD: ≥ 1, único junto con `escenarioId` | Número correlativo (#1, #2…) |
| `vigente` | Boolean | App: uno solo por escenario (con bloqueo de fila) | Si corresponde a los datos actuales |
| `origen` | String | BD: valores de la tabla anterior | Qué lo generó |
| `huella` | String | | SHA-256 de los datos de entrada y del método |
| `metodo` | String | BD: `X_CENTRADA` o `X_CONSECUTIVA` | `X_CONSECUTIVA`: X = 1..n, igual que el Excel (el actual). `X_CENTRADA`: pares e impares como principal, solo en cálculos antiguos |
| `pasoParesImpares`, `sumX2ParesImpares`, `sumXYParesImpares`, `aParesImpares`, `bParesImpares`, `ecuacionParesImpares` | Int / Decimal / String, nulos en cálculos antiguos | BD: paso 1 si n es impar, 2 si es par | Comprobación por pares e impares (X centrada, ΣX = 0) |
| `paso` | Int | BD: 1 o 2; con `X_CENTRADA`, 1 si n es impar y 2 si es par | Distancia entre valores de X |
| `tipoPeriodo`, `horizonte`, `unidadMedida`, `moneda` | | BD: mismas reglas que en escenario y empresa | Copia de los datos del escenario y la empresa |
| `n`, `sumX`, `sumY`, `sumX2`, `sumXY` | Int / Decimal(38,0) | BD: n ≥ 2 | Sumatorias de mínimos cuadrados con X = 1..n |
| `a`, `b` | Decimal(65,30) | | Coeficientes con 30 decimales (en pantalla se muestran 4) |
| `ecuacion`, `interpretacion` | String | | Textos tal como se mostraron |
| `total` | Decimal(38,0) | BD: ≥ 0 | Total proyectado (solo períodos válidos) |
| `periodosValidos` | Int | BD: entre 0 y el horizonte | Períodos que entran al total |
| `advertencias` | String[] | | Avisos de la proyección (negativos, horizonte > 6) |
| `createdAt` | timestamptz | Automático | Fecha del cálculo |

### CalculoHistorico, CalculoLinea y CalculoPeriodo

Copias inmutables vinculadas a un cálculo (borrado en cascada con él):

- **`calculo_historico`:** cada fila de la tabla de cálculo: `x` (número de período), `xCentrada` (X de la ecuación, p. ej. −2 … 2), `etiqueta`, `unidades`, `x2` y `xy`.
- **`calculo_linea`:** las líneas de producto tal como estaban: `orden`, `nombre`, `participacion` y `precio`.
- **`calculo_periodo`:** cada período proyectado: `x` (número de período), `xCentrada` (p. ej. 3, 4, 5 con n = 5), `valorExacto` (a + bX con 30 decimales), `unidades` (redondeo HALF_UP) y `valida`. La BD exige que `valida` sea igual a `unidades ≥ 0`.

### Bitacora (`bitacora`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `fecha` | timestamptz | Automático | Momento del cambio |
| `accion` | String | BD: `CREAR`, `EDITAR`, `ELIMINAR`, `DUPLICAR`, `GUARDAR_HISTORICOS`, `GUARDAR_LINEAS` o `CALCULAR` | Qué se hizo |
| `entidad` | String | BD: `EMPRESA`, `ESCENARIO` o `CALCULO` | Sobre qué |
| `entidadId`, `empresaId`, `escenarioId` | String | Sin claves foráneas | A qué registro se refiere |
| `descripcion` | String | | Texto legible del cambio |
| `datos` | Json | Opcional | Valores anteriores y nuevos, o la copia completa de lo eliminado |
| `usuarioId` | String | Opcional | Quién lo hizo (Sprint 2) |

### Usuario (`usuario`)

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | String | BD: clave primaria, cuid | Identificador |
| `email` | String | BD: único | Correo de acceso |
| `nombre` | String | BD: obligatorio | Nombre de la persona |
| `passwordHash` | String | BD: obligatorio | Hash bcrypt (costo 10) de la contraseña; nunca se guarda ni se devuelve la contraseña |
| `rol` | String | BD: `ADMINISTRADOR`, `ANALISTA` o `GERENTE` | Rol en el sistema (`ADMINISTRADOR` ve todas las empresas) |
| `createdAt` / `updatedAt` | timestamptz | Automáticos | Fechas |

### UsuarioEmpresa (`usuario_empresa`)

Tabla puente que asigna empresas a los usuarios con rol `ANALISTA` o `GERENTE`. El `ADMINISTRADOR` tiene acceso a todas las empresas sin necesidad de registros en esta tabla.

| Campo | Tipo | Restricción | Descripción |
|---|---|---|---|
| `usuarioId` | String | BD: clave primaria compuesta junto con `empresaId`, clave foránea a `usuario`, borrado en cascada | Usuario asignado |
| `empresaId` | String | BD: clave primaria compuesta junto con `usuarioId`, clave foránea a `empresa`, borrado en cascada, índice | Empresa asignada |

## Subcategorías: `parentId`

`parentId` (el "id_padre") relaciona una línea de producto con otra de la misma tabla. Así se representa una jerarquía sin crear una tabla nueva:

- `parentId = null`: línea del nivel principal, p. ej. "Damas".
- `parentId = <id de Damas>`: subcategoría de "Damas", p. ej. "Botas". Se registra en la pantalla "Subcategorías" de la línea (HU-23). Solo hay dos niveles: lo valida la aplicación.

En Prisma es la autorrelación `Subcategorias`: `padre` devuelve la línea superior y `hijos`, sus subcategorías.

Reglas que hay que tener en cuenta:

- **Supuesto:** al eliminar una línea padre se eliminan también sus subcategorías. Por eso, guardar las líneas actualiza las existentes y conserva sus id en vez de borrarlas y recrearlas.
- Si una línea tiene subcategorías, estas deben sumar 100 % y el precio de la línea no se usa.
- Al duplicar un escenario, cada `parentId` se reasigna al id de la línea copiada; si no, la copia apuntaría al escenario original.
- La base de datos no comprueba que padre e hijo sean del mismo escenario; debe validarlo la aplicación.
- Por ahora, los cálculos copian solo las líneas del nivel principal.

## Decisiones

- **Restricciones `CHECK` en la base:** la base rechaza datos imposibles (horizonte 13, unidades negativas, participación 0, tipo de período inválido…) aunque alguien se salte las validaciones de Zod. Prisma no las modela: están al final de la migración `historial_calculos_y_bitacora`.
- **Sin `enum`:** los valores fijos se guardan como texto y se validan con `CHECK`, con Zod y con [`lib/constantes.ts`](../lib/constantes.ts). Así no hubo que cambiar el código del Sprint 1.
- **`Decimal` y nunca `Float`:** evita los errores de coma flotante. Participación y precio tienen 2 decimales. a, b y el valor de la recta se guardan con 30 decimales, así que lo guardado coincide con lo calculado con decimal.js.
- **`timestamptz`:** las fechas guardan la zona horaria, así que se leen bien desde cualquier servidor (p. ej. Render).
- **Cálculos inmutables:** si cambian los datos se crea un cálculo nuevo y el anterior no se toca. Así siempre se puede saber qué datos dieron qué resultado.
- **Borrado en cascada y copia en la bitácora:** al eliminar una empresa se eliminan sus escenarios, ventas, líneas y cálculos, pero antes se guarda en `bitacora.datos` una copia completa de todo.
