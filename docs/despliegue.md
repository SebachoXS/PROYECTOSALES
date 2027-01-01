# Despliegue en Render

## Publicación

1. Cree un Blueprint en Render apuntando a este repositorio y seleccione `render.yaml`.
2. Configure la variable `RENDER_EXTERNAL_URL` con la URL pública del servicio, sin barra final.
3. Configure `JWT_SECRET` si no se genera automáticamente.
4. Conserve `JWT_EXPIRES_IN=8h` o use otra duración válida (`s`, `m`, `h`, `d`).
5. Render ejecutará las migraciones y el build antes de iniciar el servicio.
6. URL publicada: https://proyecsales.onrender.com

## Variables de entorno

- `DATABASE_URL`: cadena PostgreSQL proporcionada por la base de Render.
- `JWT_SECRET`: clave aleatoria de al menos 32 caracteres.
- `JWT_EXPIRES_IN`: duración del token y de la cookie.
- `RENDER_EXTERNAL_URL`: URL pública del servicio.
- `NODE_VERSION`: versión de Node usada por Render.

No publique secretos ni archivos `.env` en el repositorio.

## Plan gratuito

El plan gratuito puede suspender el servicio por inactividad. La primera solicitud posterior puede tardar hasta cerca de un minuto mientras el servidor inicia.

La base PostgreSQL gratuita puede tener límites de almacenamiento y tiempo de permanencia definidos por Render. Consulte el plan vigente antes de publicar datos reales.

## Problemas comunes

- Si la aplicación redirige a `localhost:10000`, configure `RENDER_EXTERNAL_URL`.
- Si el login falla por secretos, confirme que `JWT_SECRET` tenga al menos 32 caracteres.
- Si `JWT_EXPIRES_IN` es inválido, use `<numero><s|m|h|d>`, por ejemplo `8h`.
- Si no hay conexión a la base, revise `DATABASE_URL` y el estado de la base de datos.
- Si una migración falla, revise los logs del build y el estado de las migraciones antes de volver a desplegar.
