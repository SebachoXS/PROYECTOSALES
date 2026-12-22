# Decisiones técnicas – ProyecSales

Registro de las tecnologías elegidas, su versión y el motivo de la elección.

## Sprint 1

| Tecnología | Versión | Motivo |
|---|---|---|
| Next.js (App Router) | 15.x | Un solo proyecto para la interfaz y la lógica del servidor. En el Sprint 1 se usan solo **Server Actions** (`actions.ts` con `"use server"`): los formularios llaman directamente al servidor sin escribir una API. Se fija la versión 15 porque `@latest` instala Next 16, con cambios que el equipo no ha evaluado. En Next 15, `params` y `searchParams` son `Promise` y se usan con `await`. |
| React | 19 | Versión requerida por Next.js 15. |
| TypeScript | 5.x | Tipos estáticos que evitan errores entre el modelo de datos, el motor de cálculo y las pantallas. |
| Prisma ORM | 6.x | Esquema declarativo, migraciones y cliente tipado. Se fija la versión 6 (generador `prisma-client-js`, sin `prisma.config.ts` ni adaptadores) porque `@latest` instala Prisma 7, que cambia la configuración. |
| PostgreSQL | 16 (imagen `postgres:16-alpine`) | Reemplaza a SQLite (DB-01). Es la base que se usará en el despliegue en Render del Sprint 3, así que desarrollo y producción usan el mismo motor. En desarrollo corre en Docker con `docker-compose.yml` (puerto 5434), sin instalar PostgreSQL en cada equipo. Se mantienen los valores fijos como `String` validados con Zod, `lib/constantes.ts` y restricciones `CHECK`, y la unicidad sin mayúsculas con la columna `nombreNormalizado`, para no cambiar el código del Sprint 1. Cada cálculo se guarda con sus datos y resultados (tablas `calculo*`) y cada cambio queda en la tabla `bitacora`; detalle en [modelo-datos.md](modelo-datos.md). |
| decimal.js | 10.x | Los números de JavaScript (`number`) tienen errores de punto flotante. decimal.js permite cálculos exactos y el redondeo **`ROUND_HALF_UP`**, igual al de Excel (2,5 → 3; −2,5 → −3), con el que se validan los casos de prueba. Se prohíbe `Math.round` y `toFixed` de `number` en cálculos. |
| Zod | 3.x | Validación de formularios con mensajes en español; los esquemas son funciones puras que se prueban sin base de datos. |
| Vitest + vite-tsconfig-paths | última estable | Pruebas unitarias rápidas del motor de cálculo y de las validaciones, con soporte del alias `@/`. |
| CSS simple | — | `globals.css` y CSS Modules; sin librerías de componentes para mantener el proyecto liviano. |

## Sprints siguientes

| Tecnología | Sprint | Motivo |
|---|---|---|
| jose | 2 | Firmar y verificar tokens JWT para la API REST (`app/api/v1/`), compatible con el entorno de Next.js. |
| bcryptjs | 2 | Guardar las contraseñas de los usuarios como hash; implementación en JavaScript puro, sin compilación nativa en Windows. |
| Render | 3 | Despliegue de la aplicación web. |
| Kotlin | — | Aplicación móvil que consumirá la API del Sprint 2. |
