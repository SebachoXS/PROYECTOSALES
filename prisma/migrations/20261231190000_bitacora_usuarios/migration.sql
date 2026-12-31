-- La bitácora también registra la creación y edición de usuarios (entidad USUARIO).
-- El campo "usuarioId" ya existía; desde ahora se llena con quién hizo cada cambio.
ALTER TABLE "bitacora" DROP CONSTRAINT "bitacora_entidad_valida";
ALTER TABLE "bitacora"
  ADD CONSTRAINT "bitacora_entidad_valida" CHECK ("entidad" IN ('EMPRESA', 'ESCENARIO', 'CALCULO', 'USUARIO'));

-- Para filtrar la actividad por usuario.
CREATE INDEX "bitacora_usuarioId_idx" ON "bitacora"("usuarioId");
