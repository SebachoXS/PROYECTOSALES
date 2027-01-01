-- HU-11: el escenario puede usar coeficientes a y b escritos por el analista.
-- Los datos actuales quedan en CALCULADOS por el valor por defecto.
ALTER TABLE "escenario"
  ADD COLUMN "tipoCoeficientes" TEXT NOT NULL DEFAULT 'CALCULADOS',
  ADD COLUMN "aManual" DECIMAL(14,4),
  ADD COLUMN "bManual" DECIMAL(14,4);

ALTER TABLE "calculo"
  ADD COLUMN "tipoCoeficientes" TEXT NOT NULL DEFAULT 'CALCULADOS';

-- Restricciones CHECK (Prisma no las modela; viven solo en las migraciones).
ALTER TABLE "escenario"
  ADD CONSTRAINT "escenario_tipo_coeficientes_valido" CHECK ("tipoCoeficientes" IN ('CALCULADOS', 'MANUALES')),
  ADD CONSTRAINT "escenario_coeficientes_manuales" CHECK ("tipoCoeficientes" <> 'MANUALES' OR ("aManual" IS NOT NULL AND "bManual" IS NOT NULL));

ALTER TABLE "calculo"
  ADD CONSTRAINT "calculo_tipo_coeficientes_valido" CHECK ("tipoCoeficientes" IN ('CALCULADOS', 'MANUALES'));
