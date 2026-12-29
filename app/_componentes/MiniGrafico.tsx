// Mini gráfico de línea (sparkline) de las ventas históricas, con la
// proyección en otro tono. Solo decorativo: los valores están en las tablas.
type Props = {
  historicos: number[];
  proyectados?: number[];
  ancho?: number;
  alto?: number;
};

export default function MiniGrafico({ historicos, proyectados = [], ancho = 240, alto = 56 }: Props) {
  if (historicos.length < 2) {
    return (
      <svg className="mini-grafico" viewBox={`0 0 ${ancho} ${alto}`} aria-hidden="true">
        <line x1="4" x2={ancho - 4} y1={alto - 6} y2={alto - 6} className="mini-grafico-vacio" />
      </svg>
    );
  }

  const valores = [...historicos, ...proyectados];
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const rango = maximo - minimo || 1;
  const total = valores.length;
  const x = (i: number) => 4 + (i / (total - 1)) * (ancho - 8);
  const y = (v: number) => 6 + (1 - (v - minimo) / rango) * (alto - 12);

  const puntosHistoricos = historicos.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const ultimo = historicos.length - 1;
  const puntosProyeccion = [historicos[ultimo], ...proyectados]
    .map((v, i) => `${x(ultimo + i)},${y(v)}`)
    .join(" ");
  const area = `${x(0)},${alto} ${puntosHistoricos} ${x(ultimo)},${alto}`;

  return (
    <svg className="mini-grafico" viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="mini-relleno" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#mini-relleno)" />
      {proyectados.length > 0 && <polyline points={puntosProyeccion} className="mini-grafico-proyeccion" />}
      <polyline points={puntosHistoricos} className="mini-grafico-linea" />
      <circle cx={x(ultimo)} cy={y(historicos[ultimo])} r="3" className="mini-grafico-punto" />
    </svg>
  );
}
