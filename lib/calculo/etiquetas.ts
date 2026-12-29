/** Meses en español, para continuar las etiquetas en la proyección. */
const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const sinTildes = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Índice 0–11 del mes si la etiqueta es un mes ("Mayo", "may", "Setiembre"…). */
function indiceMes(etiqueta: string | null): number | null {
  if (!etiqueta) return null;
  const texto = sinTildes(etiqueta);
  if (texto === "setiembre" || texto === "set") return 8;
  const indice = MESES.findIndex((mes) => {
    const nombre = sinTildes(mes);
    return texto === nombre || (texto.length === 3 && nombre.startsWith(texto));
  });
  return indice >= 0 ? indice : null;
}

/**
 * Etiquetas de los períodos proyectados. Si la última etiqueta histórica es un
 * mes, se continúa con los meses siguientes (Mayo → Junio, Julio, Agosto),
 * como en el Excel; si no, "Período X".
 */
export function etiquetasProyectadas(etiquetasHistoricas: (string | null)[], h: number): string[] {
  const n = etiquetasHistoricas.length;
  const ultimo = indiceMes(etiquetasHistoricas[n - 1] ?? null);
  return Array.from({ length: h }, (_, k) =>
    ultimo === null ? `Período ${n + k + 1}` : MESES[(ultimo + k + 1) % 12],
  );
}

/** Nombre del período en singular para los textos ("Cada mes…"). */
export const NOMBRE_PERIODO_SINGULAR: Record<string, string> = {
  SEMANAL: "semana",
  MENSUAL: "mes",
  TRIMESTRAL: "trimestre",
  ANUAL: "año",
};
