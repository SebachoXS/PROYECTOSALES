/** Dice siempre con qué coeficientes se proyecta (HU-11). */
export default function InsigniaCoeficientes({ tipo }: { tipo: string }) {
  return tipo === "MANUALES" ? (
    <span className="insignia insignia-aviso">Coeficientes ingresados manualmente</span>
  ) : (
    <span className="insignia">Coeficientes calculados</span>
  );
}
