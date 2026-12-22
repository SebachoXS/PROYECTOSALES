-- Método de pares e impares (indicado por el Product Owner): X se centra para
-- que ΣX = 0. Los cálculos guardados antes se hicieron con X = 1..n: se marcan
-- como X_CONSECUTIVA, conservan sus valores y su X es el número de período.

-- AlterTable
ALTER TABLE "calculo" ADD COLUMN     "metodo" TEXT NOT NULL DEFAULT 'X_CONSECUTIVA',
ADD COLUMN     "paso" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "calculo_historico" ADD COLUMN     "xCentrada" INTEGER;
UPDATE "calculo_historico" SET "xCentrada" = "x";
ALTER TABLE "calculo_historico" ALTER COLUMN "xCentrada" SET NOT NULL;

-- AlterTable
ALTER TABLE "calculo_periodo" ADD COLUMN     "xCentrada" INTEGER;
UPDATE "calculo_periodo" SET "xCentrada" = "x";
ALTER TABLE "calculo_periodo" ALTER COLUMN "xCentrada" SET NOT NULL;

-- Los valores por defecto solo eran para las filas existentes.
ALTER TABLE "calculo" ALTER COLUMN "metodo" DROP DEFAULT;
ALTER TABLE "calculo" ALTER COLUMN "paso" DROP DEFAULT;

-- Restricciones.
ALTER TABLE "calculo"
  ADD CONSTRAINT "calculo_metodo_valido" CHECK ("metodo" IN ('X_CENTRADA', 'X_CONSECUTIVA')),
  ADD CONSTRAINT "calculo_paso_valido" CHECK ("paso" IN (1, 2)),
  ADD CONSTRAINT "calculo_paso_segun_n" CHECK ("metodo" <> 'X_CENTRADA' OR "paso" = CASE WHEN "n" % 2 = 0 THEN 2 ELSE 1 END);

ALTER TABLE "calculo" DROP CONSTRAINT "calculo_origen_valido";
ALTER TABLE "calculo" ADD CONSTRAINT "calculo_origen_valido" CHECK ("origen" IN ('INICIAL', 'HISTORICOS', 'LINEAS', 'ESCENARIO', 'EMPRESA', 'DUPLICADO', 'CONSULTA', 'METODO'));
