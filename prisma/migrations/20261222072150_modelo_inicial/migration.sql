-- CreateTable
CREATE TABLE "empresa" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombreNormalizado" TEXT NOT NULL,
    "unidadMedida" TEXT NOT NULL,
    "moneda" TEXT NOT NULL DEFAULT 'USD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "escenario" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipoPeriodo" TEXT NOT NULL,
    "horizonte" INTEGER NOT NULL DEFAULT 3,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "escenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venta_historica" (
    "id" TEXT NOT NULL,
    "escenarioId" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "etiqueta" TEXT,
    "unidades" INTEGER NOT NULL,

    CONSTRAINT "venta_historica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "linea_producto" (
    "id" TEXT NOT NULL,
    "escenarioId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "participacion" DECIMAL(65,30) NOT NULL,
    "precio" DECIMAL(65,30) NOT NULL,
    "orden" INTEGER NOT NULL,
    "parentId" TEXT,

    CONSTRAINT "linea_producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "empresa_nombreNormalizado_key" ON "empresa"("nombreNormalizado");

-- CreateIndex
CREATE UNIQUE INDEX "escenario_empresaId_nombre_key" ON "escenario"("empresaId", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "venta_historica_escenarioId_x_key" ON "venta_historica"("escenarioId", "x");

-- CreateIndex
CREATE INDEX "linea_producto_escenarioId_idx" ON "linea_producto"("escenarioId");

-- CreateIndex
CREATE INDEX "linea_producto_parentId_idx" ON "linea_producto"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- AddForeignKey
ALTER TABLE "escenario" ADD CONSTRAINT "escenario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta_historica" ADD CONSTRAINT "venta_historica_escenarioId_fkey" FOREIGN KEY ("escenarioId") REFERENCES "escenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "linea_producto" ADD CONSTRAINT "linea_producto_escenarioId_fkey" FOREIGN KEY ("escenarioId") REFERENCES "escenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "linea_producto" ADD CONSTRAINT "linea_producto_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "linea_producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
