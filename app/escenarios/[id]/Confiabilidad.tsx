import Link from "next/link";
import { advertenciaAjuste, type Ajuste, type Confiabilidad } from "@/lib/calculo";
import { formatearDecimal } from "@/lib/formato";

const CLASIFICACION: Record<Confiabilidad, { texto: string; insignia: string }> = {
  ALTA: { texto: "Confiabilidad alta", insignia: "insignia-ok" },
  MEDIA: { texto: "Confiabilidad media", insignia: "insignia-primaria" },
  BAJA: { texto: "Confiabilidad baja", insignia: "insignia-aviso" },
};

/**
 * Indicador de R² con 4 decimales y su clasificación en texto (PA-10.1).
 * Con coeficientes manuales `ajuste` es null: R² mide la recta calculada.
 */
export function IndicadorConfiabilidad({ ajuste, manuales }: { ajuste: Ajuste | null; manuales: boolean }) {
  const clasificacion = ajuste && CLASIFICACION[ajuste.confiabilidad];
  return (
    <div className="indicador">
      <div className="indicador-titulo">Confiabilidad (R²)</div>
      <div className="indicador-valor">{ajuste ? formatearDecimal(ajuste.r2, 4) : "No aplica"}</div>
      <div className="indicador-detalle">
        {clasificacion ? (
          <span className={`insignia ${clasificacion.insignia}`}>{clasificacion.texto}</span>
        ) : manuales ? (
          "Coeficientes ingresados manualmente"
        ) : (
          "Todas las ventas históricas son iguales"
        )}
      </div>
    </div>
  );
}

/** Advertencia cuando el ajuste es bajo, con enlace para revisar los históricos. */
export function AvisoConfiabilidad({ ajuste, escenarioId }: { ajuste: Ajuste | null; escenarioId: string }) {
  const advertencia = advertenciaAjuste(ajuste);
  if (!advertencia) return null;
  return (
    <p className="aviso">
      {advertencia} <Link href={`/escenarios/${escenarioId}/historicos`}>Ir a Históricos</Link>
    </p>
  );
}
