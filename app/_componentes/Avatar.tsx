// Avatar con las iniciales del nombre y un degradado fijo por nombre.
const COLORES = [
  "#2a5cf0",
  "#0f172a",
  "#3a4150",
  "#1e3a8a",
  "#475569",
  "#3f6ef0",
];

function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const letras = palabras.length > 1 ? palabras[0][0] + palabras[1][0] : (palabras[0] ?? "?").slice(0, 2);
  return letras.toUpperCase();
}

function indice(nombre: string): number {
  let suma = 0;
  for (const caracter of nombre.toLowerCase()) suma = (suma * 31 + caracter.charCodeAt(0)) % 9973;
  return suma % COLORES.length;
}

export default function Avatar({ nombre, tamano = 44 }: { nombre: string; tamano?: number }) {
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{
        width: tamano,
        height: tamano,
        fontSize: tamano * 0.38,
        background: COLORES[indice(nombre)],
      }}
    >
      {iniciales(nombre)}
    </span>
  );
}
