-- El resultado principal vuelve a X = 1..n (igual que el Excel del curso) y se
-- guarda la comprobación por pares e impares. Columnas nulas en cálculos antiguos.

-- AlterTable
ALTER TABLE "calculo" ADD COLUMN     "aParesImpares" DECIMAL(65,30),
ADD COLUMN     "bParesImpares" DECIMAL(65,30),
ADD COLUMN     "ecuacionParesImpares" TEXT,
ADD COLUMN     "pasoParesImpares" INTEGER,
ADD COLUMN     "sumX2ParesImpares" DECIMAL(38,0),
ADD COLUMN     "sumXYParesImpares" DECIMAL(38,0);

-- AlterTable
ALTER TABLE "calculo_periodo" ADD COLUMN     "etiqueta" TEXT;


ALTER TABLE "calculo" ADD CONSTRAINT "calculo_paso_pares_impares" CHECK ("pasoParesImpares" IS NULL OR "pasoParesImpares" = CASE WHEN "n" % 2 = 0 THEN 2 ELSE 1 END);
