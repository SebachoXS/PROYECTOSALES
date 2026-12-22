-- AlterTable
ALTER TABLE "empresa" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(3),
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "escenario" ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(3),
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "linea_producto" ADD COLUMN     "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "participacion" SET DATA TYPE DECIMAL(5,2),
ALTER COLUMN "precio" SET DATA TYPE DECIMAL(12,2);

-- AlterTable
ALTER TABLE "usuario" ADD COLUMN     "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "venta_historica" ADD COLUMN     "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "calculo" (
    "id" TEXT NOT NULL,
    "escenarioId" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "vigente" BOOLEAN NOT NULL DEFAULT true,
    "origen" TEXT NOT NULL,
    "huella" TEXT NOT NULL,
    "tipoPeriodo" TEXT NOT NULL,
    "horizonte" INTEGER NOT NULL,
    "unidadMedida" TEXT NOT NULL,
    "moneda" TEXT NOT NULL,
    "n" INTEGER NOT NULL,
    "sumX" DECIMAL(38,0) NOT NULL,
    "sumY" DECIMAL(38,0) NOT NULL,
    "sumX2" DECIMAL(38,0) NOT NULL,
    "sumXY" DECIMAL(38,0) NOT NULL,
    "a" DECIMAL(65,30) NOT NULL,
    "b" DECIMAL(65,30) NOT NULL,
    "ecuacion" TEXT NOT NULL,
    "interpretacion" TEXT NOT NULL,
    "total" DECIMAL(38,0) NOT NULL,
    "periodosValidos" INTEGER NOT NULL,
    "advertencias" TEXT[],
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "calculo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calculo_historico" (
    "id" TEXT NOT NULL,
    "calculoId" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "etiqueta" TEXT,
    "unidades" INTEGER NOT NULL,
    "x2" DECIMAL(38,0) NOT NULL,
    "xy" DECIMAL(38,0) NOT NULL,

    CONSTRAINT "calculo_historico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calculo_linea" (
    "id" TEXT NOT NULL,
    "calculoId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "participacion" DECIMAL(5,2) NOT NULL,
    "precio" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "calculo_linea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calculo_periodo" (
    "id" TEXT NOT NULL,
    "calculoId" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "valorExacto" DECIMAL(65,30) NOT NULL,
    "unidades" DECIMAL(38,0) NOT NULL,
    "valida" BOOLEAN NOT NULL,

    CONSTRAINT "calculo_periodo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bitacora" (
    "id" TEXT NOT NULL,
    "fecha" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT NOT NULL,
    "empresaId" TEXT,
    "escenarioId" TEXT,
    "descripcion" TEXT NOT NULL,
    "datos" JSONB,
    "usuarioId" TEXT,

    CONSTRAINT "bitacora_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "calculo_escenarioId_vigente_idx" ON "calculo"("escenarioId", "vigente");

-- CreateIndex
CREATE UNIQUE INDEX "calculo_escenarioId_numero_key" ON "calculo"("escenarioId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "calculo_historico_calculoId_x_key" ON "calculo_historico"("calculoId", "x");

-- CreateIndex
CREATE UNIQUE INDEX "calculo_linea_calculoId_orden_key" ON "calculo_linea"("calculoId", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "calculo_periodo_calculoId_x_key" ON "calculo_periodo"("calculoId", "x");

-- CreateIndex
CREATE INDEX "bitacora_fecha_idx" ON "bitacora"("fecha");

-- CreateIndex
CREATE INDEX "bitacora_empresaId_idx" ON "bitacora"("empresaId");

-- CreateIndex
CREATE INDEX "bitacora_escenarioId_idx" ON "bitacora"("escenarioId");

-- CreateIndex
CREATE INDEX "bitacora_entidad_entidadId_idx" ON "bitacora"("entidad", "entidadId");

-- AddForeignKey
ALTER TABLE "calculo" ADD CONSTRAINT "calculo_escenarioId_fkey" FOREIGN KEY ("escenarioId") REFERENCES "escenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calculo_historico" ADD CONSTRAINT "calculo_historico_calculoId_fkey" FOREIGN KEY ("calculoId") REFERENCES "calculo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calculo_linea" ADD CONSTRAINT "calculo_linea_calculoId_fkey" FOREIGN KEY ("calculoId") REFERENCES "calculo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calculo_periodo" ADD CONSTRAINT "calculo_periodo_calculoId_fkey" FOREIGN KEY ("calculoId") REFERENCES "calculo"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Las filas existentes reciben la fecha actual; después se quita el valor por
-- defecto porque updatedAt lo completa Prisma (@updatedAt).
ALTER TABLE "linea_producto" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "venta_historica" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "usuario" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- Restricciones CHECK: la base rechaza datos imposibles aunque se salten las
-- validaciones de Zod (Prisma no las modela; viven solo en las migraciones).
ALTER TABLE "empresa"
  ADD CONSTRAINT "empresa_nombre_no_vacio" CHECK (length(btrim("nombre")) > 0),
  ADD CONSTRAINT "empresa_unidad_no_vacia" CHECK (length(btrim("unidadMedida")) > 0),
  ADD CONSTRAINT "empresa_moneda_valida" CHECK ("moneda" IN ('USD'));

ALTER TABLE "escenario"
  ADD CONSTRAINT "escenario_nombre_no_vacio" CHECK (length(btrim("nombre")) > 0),
  ADD CONSTRAINT "escenario_tipo_periodo_valido" CHECK ("tipoPeriodo" IN ('SEMANAL', 'MENSUAL', 'TRIMESTRAL', 'ANUAL')),
  ADD CONSTRAINT "escenario_horizonte_rango" CHECK ("horizonte" BETWEEN 1 AND 12);

ALTER TABLE "venta_historica"
  ADD CONSTRAINT "venta_x_positivo" CHECK ("x" >= 1),
  ADD CONSTRAINT "venta_unidades_no_negativas" CHECK ("unidades" >= 0);

ALTER TABLE "linea_producto"
  ADD CONSTRAINT "linea_nombre_no_vacio" CHECK (length(btrim("nombre")) > 0),
  ADD CONSTRAINT "linea_participacion_rango" CHECK ("participacion" > 0 AND "participacion" <= 100),
  ADD CONSTRAINT "linea_precio_positivo" CHECK ("precio" > 0),
  ADD CONSTRAINT "linea_orden_positivo" CHECK ("orden" >= 1);

ALTER TABLE "calculo"
  ADD CONSTRAINT "calculo_numero_positivo" CHECK ("numero" >= 1),
  ADD CONSTRAINT "calculo_origen_valido" CHECK ("origen" IN ('INICIAL', 'HISTORICOS', 'LINEAS', 'ESCENARIO', 'EMPRESA', 'DUPLICADO', 'CONSULTA')),
  ADD CONSTRAINT "calculo_tipo_periodo_valido" CHECK ("tipoPeriodo" IN ('SEMANAL', 'MENSUAL', 'TRIMESTRAL', 'ANUAL')),
  ADD CONSTRAINT "calculo_horizonte_rango" CHECK ("horizonte" BETWEEN 1 AND 12),
  ADD CONSTRAINT "calculo_n_minimo" CHECK ("n" >= 2),
  ADD CONSTRAINT "calculo_validos_rango" CHECK ("periodosValidos" BETWEEN 0 AND "horizonte"),
  ADD CONSTRAINT "calculo_total_no_negativo" CHECK ("total" >= 0);

ALTER TABLE "calculo_historico"
  ADD CONSTRAINT "calculo_historico_x_positivo" CHECK ("x" >= 1),
  ADD CONSTRAINT "calculo_historico_unidades_no_negativas" CHECK ("unidades" >= 0);

ALTER TABLE "calculo_linea"
  ADD CONSTRAINT "calculo_linea_participacion_rango" CHECK ("participacion" > 0 AND "participacion" <= 100),
  ADD CONSTRAINT "calculo_linea_precio_positivo" CHECK ("precio" > 0);

ALTER TABLE "calculo_periodo"
  ADD CONSTRAINT "calculo_periodo_validez" CHECK ("valida" = ("unidades" >= 0));

ALTER TABLE "bitacora"
  ADD CONSTRAINT "bitacora_accion_valida" CHECK ("accion" IN ('CREAR', 'EDITAR', 'ELIMINAR', 'DUPLICAR', 'GUARDAR_HISTORICOS', 'GUARDAR_LINEAS', 'CALCULAR')),
  ADD CONSTRAINT "bitacora_entidad_valida" CHECK ("entidad" IN ('EMPRESA', 'ESCENARIO', 'CALCULO'));

ALTER TABLE "usuario"
  ADD CONSTRAINT "usuario_rol_valido" CHECK ("rol" IN ('ADMINISTRADOR', 'ANALISTA', 'GERENTE'));
