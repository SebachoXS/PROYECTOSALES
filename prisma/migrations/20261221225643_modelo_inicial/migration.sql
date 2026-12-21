-- CreateTable
CREATE TABLE "empresa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombre" TEXT NOT NULL,
    "nombreNormalizado" TEXT NOT NULL,
    "unidadMedida" TEXT NOT NULL,
    "moneda" TEXT NOT NULL DEFAULT 'USD',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "escenario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "empresaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipoPeriodo" TEXT NOT NULL,
    "horizonte" INTEGER NOT NULL DEFAULT 3,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "escenario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "venta_historica" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "escenarioId" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "etiqueta" TEXT,
    "unidades" INTEGER NOT NULL,
    CONSTRAINT "venta_historica_escenarioId_fkey" FOREIGN KEY ("escenarioId") REFERENCES "escenario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "linea_producto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "escenarioId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "participacion" DECIMAL NOT NULL,
    "precio" DECIMAL NOT NULL,
    "orden" INTEGER NOT NULL,
    "parentId" TEXT,
    CONSTRAINT "linea_producto_escenarioId_fkey" FOREIGN KEY ("escenarioId") REFERENCES "escenario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "linea_producto_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "linea_producto" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "usuario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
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
