-- Asignación de empresas a usuarios (TI-01.4). El valor 'ADMINISTRADOR' del rol
-- ya está incluido en la restricción CHECK "usuario_rol_valido" de la migración
-- historial_calculos_y_bitacora.

-- CreateTable
CREATE TABLE "usuario_empresa" (
    "usuarioId" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,

    CONSTRAINT "usuario_empresa_pkey" PRIMARY KEY ("usuarioId","empresaId")
);

-- CreateIndex
CREATE INDEX "usuario_empresa_empresaId_idx" ON "usuario_empresa"("empresaId");

-- AddForeignKey
ALTER TABLE "usuario_empresa" ADD CONSTRAINT "usuario_empresa_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_empresa" ADD CONSTRAINT "usuario_empresa_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
