# ProyecSales

Sistema web **multiempresa** para elaborar el **presupuesto de ventas por el método de mínimos cuadrados**. El analista registra una empresa, crea escenarios de presupuesto, carga las ventas históricas y las líneas de producto, y el sistema calcula la ecuación de tendencia `Y = a + bX` y proyecta las unidades de los próximos períodos.

Proyecto del **Grupo 2**.

## Despliegue

- Aplicación web: https://proyecsales.onrender.com
- API: https://proyecsales.onrender.com/api/v1/

---

## Objetivo del Sprint 1

> El analista configura una empresa con sus datos y obtiene la ecuación de mínimos cuadrados y la proyección de unidades, con resultados iguales a los casos de prueba 1 (Calzados Andinos) y 2 (Empresa Trimestral).

Historias del Sprint 1: IT-01 (arquitectura), HU-02 (empresas), HU-03 (escenarios), HU-04 (ventas históricas), HU-06 (líneas de producto), HU-07 (cálculo de a, b y ecuación), HU-08 (proyección de unidades).

---

## Integrantes y roles

| Integrante | Rol en el equipo | Responsabilidades en el Sprint 1 |
|---|---|---|
| Sebastián Pauta | Scrum Master | IT-01 (repositorio y decisiones técnicas), HU-07 (sumatorias y coeficientes), HU-08 (proyección HALF_UP), evidencias y Sprint Review |
| Justin Miranda | Desarrollador | IT-01 (proyecto Next.js y Prisma), HU-03 (escenarios), HU-04 (ventas históricas), HU-07 (pantalla de resultados) |
| Francisco Gálvez | Desarrollador | IT-01 (modelo de datos), HU-02 (empresas), HU-06 (líneas de producto), HU-08 (tabla de proyección) |

---

## Stack tecnológico

Las versiones se instalan **siempre de forma explícita** (`@latest` instala Next 16 y Prisma 7, que no se usan en este proyecto).

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js (App Router) | 15.x | Aplicación web; en el Sprint 1 solo **Server Actions** |
| React | 19 | Interfaz |
| TypeScript | 5.x | Lenguaje |
| Prisma ORM | 6.x | Acceso a datos (`prisma-client-js`) |
| PostgreSQL | 16 (Docker) | Base de datos; se levanta con `docker-compose.yml` |
| decimal.js | última 10.x | Cálculos exactos y redondeo `ROUND_HALF_UP` |
| Zod | 3.x | Validación de formularios |
| Vitest + vite-tsconfig-paths | última | Pruebas unitarias |
| CSS simple | — | `globals.css` / CSS Modules, sin librerías de componentes |

Sprints siguientes: **jose + bcryptjs** (API con JWT, Sprint 2), **Render** (despliegue, Sprint 3), **Kotlin** (aplicación móvil). Detalle y motivos en [docs/decisiones-tecnicas.md](docs/decisiones-tecnicas.md).

---

## Estrategia de ramas

- `main` contiene solo trabajo revisado e integrado mediante Pull Request.
- Una rama por historia, con el formato `feature/<HISTORIA>-<descripcion>`.
- Nunca se hace `git push --force` en ramas compartidas.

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
| UI-01 (mejora de interfaz) | `feature/UI-01-interfaz-moderna` | Justin |
| DB-01 (migración a PostgreSQL) | `feature/DB-01-postgres` | Francisco |
| CAL-01 (cálculo igual al Excel y comprobación por pares e impares) | `feature/CAL-01-pares-impares` | Justin |

### Ramas del Sprint 3

Detalle de cada tarea en [SPRINT3_EJECUCION.md](SPRINT3_EJECUCION.md) (PARTE B.3). No se saca una rama de la rama de otra historia: cada historia sale de `main` y tiene su propio PR.

| Ítem | Rama | Programa | Revisa e integra |
|---|---|---|---|
| Base | `feature/TI-00-base-sprint3` | Sebastián | Sebastián |
| HU-18 | `feature/HU-18-login-app` | Sebastián | Sebastián |
| HU-19 | `feature/HU-19-resumen-app` | Sebastián | Sebastián |
| HU-20 | `feature/HU-20-detalle-app` | Sebastián | Sebastián |
| HU-22 | `feature/HU-22-sin-conexion` | Sebastián | Sebastián |
| HU-21 (reserva) | `feature/HU-21-grafico-app` | Sebastián | Sebastián |
| HU-09 | `feature/HU-09-grafico` | Francisco | Sebastián |
| HU-10 | `feature/HU-10-r2` | Justin y Francisco | Sebastián |
| HU-11 (reserva) | `feature/HU-11-coeficientes` | Francisco | Sebastián |
| IT-02 | `feature/IT-02-despliegue` y `feature/IT-02-apk` | Justin | Sebastián |
| Manual de usuario | `feature/TI-00-manual-usuario` | Justin | Sebastián |
| Manual técnico | `feature/TI-00-manual-tecnico` | Justin | Sebastián |
| Pruebas | `feature/TI-00-pruebas-sistema` | Francisco | Sebastián |
| Cierre | `feature/TI-00-cierre-sprint3` | Francisco | Sebastián |

---

## Convención de commits

Cada commit corresponde a una tarea y sigue el formato:

```
TI-XX.X: descripción en español, en minúsculas y en infinitivo o sustantivo
```

Ejemplo: `TI-02.1: registro, edición y listado de empresas`.

Cada integrante hace sus commits con **su propio nombre y el correo de su cuenta de GitHub**:

```bash
git config --global user.name "Nombre Apellido"
git config --global user.email "correo-de-su-github"
```

---

## Flujo de Pull Request

1. Al terminar la última tarea de una historia, el responsable abre un Pull Request de la rama de la historia hacia `main`, con el título de la historia (p. ej. `HU-02: Registrar empresa`).
2. **La revisión es obligatoria:** el revisor asignado en la tabla de ramas revisa el código, ejecuta las pruebas y aprueba (o pide cambios).
3. Desde el Sprint 3, **Sebastián (Scrum Master) revisa, aprueba e integra todos los PR** con **Create a merge commit** (sin squash, para conservar el autor de cada commit). Francisco y Justin son desarrolladores y no integran PR.
4. Después de integrar, el resto del equipo actualiza su copia con `git checkout main && git pull`.

La guía paso a paso de cada tarea está en [SPRINT3_EJECUCION.md](SPRINT3_EJECUCION.md) (Sprint 3: app móvil, R², despliegue y manuales). Las anteriores quedan en [SPRINT2_EJECUCION.md](SPRINT2_EJECUCION.md) y [SPRINT1_EJECUCION.md](SPRINT1_EJECUCION.md).

---

## Instalación

### Requisitos

- **Git**: https://git-scm.com
- **Node.js 20 o superior** (versión LTS): https://nodejs.org
- **Docker Desktop**: https://www.docker.com/products/docker-desktop. No hace falta instalar PostgreSQL.

### Windows

1. Copie `.env.example` como `.env` y genere su propia `JWT_SECRET`:

   ```powershell
   Copy-Item .env.example .env
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   Pegue el texto que imprime el segundo comando en `JWT_SECRET` dentro de `.env`. El archivo `.env` nunca se sube a GitHub.

2. Abra **Docker Desktop** y levante la base de datos PostgreSQL:

   ```powershell
   docker compose up -d
   ```

   Queda en `localhost:5434` (usuario, contraseña y base: `proyecsales`). Para detenerla: `docker compose down` (los datos se conservan en el volumen `datos-postgres`).

3. Instale las dependencias:

   ```powershell
   npm install
   ```

4. Cree las tablas:

   ```powershell
   npx prisma migrate dev
   ```

5. Cargue los datos de ejemplo:

   ```powershell
   npm run db:seed
   ```

6. Ejecute las pruebas y la revisión de tipos:

   ```powershell
   npm test
   npm run typecheck
   ```

7. Inicie el servidor de desarrollo:

   ```powershell
   npm run dev
   ```

   Abra http://localhost:3000.

## Usuarios de ejemplo

El seed crea tres usuarios. La contraseña de los tres es el valor de `SEED_PASSWORD` del archivo `.env` (en `.env.example` viene `Demo2026*`).

| Correo | Rol | Empresas | Dónde entra |
|---|---|---|---|
| `admin@proyecsales.test` | Administrador | Todas | Web y API; gestiona usuarios |
| `analista@proyecsales.test` | Analista | Calzados Andinos y Empresa Trimestral | Web y API |
| `gerente@proyecsales.test` | Gerente | Calzados Andinos | Solo API (`POST /api/v1/auth/login`) |

La documentación de la API está en http://localhost:3000/api/v1/docs.
