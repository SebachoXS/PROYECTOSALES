# Decisiones técnicas – ProyecSales

Registro de las tecnologías elegidas, su versión y el motivo de la elección.

## Sprint 1

| Tecnología | Versión | Motivo |
|---|---|---|
| Next.js (App Router) | 15.x | Un solo proyecto para la interfaz y la lógica del servidor. En el Sprint 1 se usan solo **Server Actions** (`actions.ts` con `"use server"`): los formularios llaman directamente al servidor sin escribir una API. Se fija la versión 15 porque `@latest` instala Next 16, con cambios que el equipo no ha evaluado. En Next 15, `params` y `searchParams` son `Promise` y se usan con `await`. |
| React | 19 | Versión requerida por Next.js 15. |
| TypeScript | 5.x | Tipos estáticos que evitan errores entre el modelo de datos, el motor de cálculo y las pantallas. |
| Prisma ORM | 6.x | Esquema declarativo, migraciones y cliente tipado. Se fija la versión 6 (generador `prisma-client-js`, sin `prisma.config.ts` ni adaptadores) porque `@latest` instala Prisma 7, que cambia la configuración. |
| SQLite | archivo `prisma/dev.db` | No requiere instalar ningún servidor: cada integrante crea su base con `prisma migrate dev` + `seed`, lo que es ideal para el desarrollo en equipo. Limitaciones aceptadas: sin `enum` de Prisma (los valores fijos se guardan como `String` y se validan con Zod y `lib/constantes.ts`), sin atributos `@db.*`, y unicidad sin mayúsculas mediante la columna `nombreNormalizado`. Para el despliegue en Render del Sprint 3 se evaluará un **disco persistente** o **migrar a PostgreSQL** cambiando solo el `provider` del esquema. |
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
