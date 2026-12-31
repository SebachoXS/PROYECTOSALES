/** Ancho medio de un carácter con la letra de 12 px de las marcas del eje. */
const ANCHO_CARACTER = 7;
/** Separación mínima entre dos marcas vecinas. */
const SEPARACION = 8;

const anchoTexto = (texto: string) => texto.length * ANCHO_CARACTER;

/**
 * Marcas del eje X. Si todas las etiquetas caben en el ancho de un período se
 * muestran las etiquetas ("Enero"…); si no, los números de período, salteados
 * lo necesario para que no se superpongan.
 */
export function marcasEjeX(etiquetas: string[], anchoPeriodo: number): { x: number; texto: string }[] {
  const cabenEtiquetas = etiquetas.every((e) => anchoTexto(e) + SEPARACION <= anchoPeriodo);
  if (cabenEtiquetas) return etiquetas.map((texto, i) => ({ x: i + 1, texto }));

  const total = etiquetas.length;
  const cada = Math.max(1, Math.ceil((anchoTexto(String(total)) + SEPARACION) / anchoPeriodo));
  return etiquetas
    .map((_, i) => ({ x: i + 1, texto: String(i + 1) }))
    .filter(({ x }) => (x - 1) % cada === 0);
}
