// Avatar con las iniciales del nombre y un degradado fijo por nombre.
const DEGRADADOS = [
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #0ea5e9, #6366f1)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #ec4899, #8b5cf6)",
  "linear-gradient(135deg, #14b8a6, #22c55e)",
];

function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const letras = palabras.length > 1 ? palabras[0][0] + palabras[1][0] : (palabras[0] ?? "?").slice(0, 2);
  return letras.toUpperCase();
}

function indice(nombre: string): number {
  let suma = 0;
  for (const caracter of nombre.toLowerCase()) suma = (suma * 31 + caracter.charCodeAt(0)) % 9973;
  return suma % DEGRADADOS.length;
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
        background: DEGRADADOS[indice(nombre)],
      }}
    >
      {iniciales(nombre)}
    </span>
  );
}
