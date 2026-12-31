"use client";

import { useEffect, useRef, useState } from "react";
import { formatearDecimal, formatearEntero } from "@/lib/formato";
import { marcasEjeX } from "./ejeX";
import estilos from "./grafico.module.css";

export type PuntoHistorico = { x: number; etiqueta: string; y: number };
export type PuntoProyectado = {
  x: number;
  etiqueta: string;
  recta: number;
  unidades: number;
  valida: boolean;
};

type Props = {
  historicos: PuntoHistorico[];
  proyectados: PuntoProyectado[];
  /** Coeficientes solo para dibujar la recta (los valores mostrados vienen calculados). */
  a: number;
  b: number;
  unidad: string;
  /** Tipo de período en singular ("mes"), para el título del eje X. */
  periodo: string;
};

// Geometría del lienzo (unidades del viewBox).
const ANCHO_MAXIMO = 760;
const ALTO = 340;
const M = { izq: 64, der: 24, arr: 40, aba: 46 };

/** Paso "redondo" (1, 2, 5 × 10^k) para ~5 marcas en el eje Y. */
function pasoRedondo(rango: number): number {
  const bruto = rango / 5;
  const potencia = 10 ** Math.floor(Math.log10(bruto || 1));
  const base = bruto / potencia;
  const factor = base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10;
  return factor * potencia;
}

export default function GraficoTendencia({ historicos, proyectados, a, b, unidad, periodo }: Props) {
  const [activo, setActivo] = useState<number | null>(null);

  // En pantallas angostas el viewBox toma el ancho real, para que el texto no se encoja.
  const lienzo = useRef<HTMLDivElement>(null);
  const [anchoLienzo, setAnchoLienzo] = useState(ANCHO_MAXIMO);
  useEffect(() => {
    const observador = new ResizeObserver(([entrada]) => {
      const medido = Math.round(entrada.contentRect.width);
      if (medido > 0) setAnchoLienzo(Math.min(ANCHO_MAXIMO, medido));
    });
    observador.observe(lienzo.current!);
    return () => observador.disconnect();
  }, []);

  const n = historicos.length;
  const xMax = n + proyectados.length;
  const valores = [
    ...historicos.map((p) => p.y),
    ...proyectados.map((p) => p.unidades),
    ...proyectados.map((p) => p.recta),
    a + b,
  ];
  const minimo = Math.min(0, ...valores);
  const maximo = Math.max(...valores);
  const paso = pasoRedondo(maximo - minimo);
  const yMin = Math.floor(minimo / paso) * paso;
  const yMax = Math.ceil((maximo * 1.04) / paso) * paso;

  const ancho = anchoLienzo - M.izq - M.der;
  const alto = ALTO - M.arr - M.aba;
  const sx = (x: number) => M.izq + ((x - 0.5) / xMax) * ancho;
  const sy = (y: number) => M.arr + (1 - (y - yMin) / (yMax - yMin)) * alto;

  const marcasY: number[] = [];
  for (let v = yMin; v <= yMax + paso / 2; v += paso) marcasY.push(v);
  const marcasX = marcasEjeX([...historicos, ...proyectados].map((p) => p.etiqueta), ancho / xMax);

  const lineaHistorica = historicos.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x)},${sy(p.y)}`).join(" ");
  const ultimo = historicos[n - 1];
  const lineaProyeccion = [ultimo, ...proyectados.map((p) => ({ x: p.x, y: p.unidades }))]
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x)},${sy(p.y)}`)
    .join(" ");
  // Si "Proyección" no cabe dentro de su zona, se omite: ya la indican la leyenda y el sombreado.
  const zonaAngosta = anchoLienzo - M.der - sx(n + 0.5) < 95;
  const hayNoValidas = proyectados.some((p) => !p.valida);

  function moverPuntero(evento: React.PointerEvent<SVGRectElement>) {
    const rect = evento.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const xSvg = ((evento.clientX - rect.left) / rect.width) * anchoLienzo;
    const x = Math.min(xMax, Math.max(1, Math.floor(((xSvg - M.izq) / ancho) * xMax + 1)));
    setActivo(x);
  }

  const historicoActivo = historicos.find((p) => p.x === activo);
  const proyectadoActivo = proyectados.find((p) => p.x === activo);
  const rectaActiva = activo !== null ? a + b * activo : null;
  const izquierdaTooltip = activo !== null ? (sx(activo) / anchoLienzo) * 100 : 0;

  // En pantallas angostas no cabe al costado de la cruz: se desplaza sin salir del gráfico.
  const tooltipDentro = anchoLienzo < 560;

  return (
    <div className={estilos.raiz}>
      <ul className={estilos.leyenda}>
        <li>
          <span className={`${estilos.muestra} ${estilos.muestraHistorica}`} aria-hidden="true" />
          Ventas históricas
        </li>
        <li>
          <span className={`${estilos.muestra} ${estilos.muestraProyeccion}`} aria-hidden="true" />
          Proyección
        </li>
        <li>
          <span className={`${estilos.muestra} ${estilos.muestraRecta}`} aria-hidden="true" />
          Recta Y = a + bX
        </li>
        {hayNoValidas && (
          <li>
            <span className={`${estilos.muestra} ${estilos.muestraNoValida}`} aria-hidden="true" />
            No válida (negativa)
          </li>
        )}
      </ul>

      <div className={estilos.lienzo} ref={lienzo}>
        <svg
          viewBox={`0 0 ${anchoLienzo} ${ALTO}`}
          role="img"
          aria-label={`Gráfico de ventas históricas de ${n} períodos y proyección de ${proyectados.length} períodos en ${unidad}. Los valores exactos están en las tablas de abajo.`}
        >
          {/* Rejilla y eje Y */}
          {marcasY.map((v) => (
            <g key={v}>
              <line
                x1={M.izq}
                x2={anchoLienzo - M.der}
                y1={sy(v)}
                y2={sy(v)}
                className={v === 0 ? estilos.base : estilos.rejilla}
              />
              <text x={M.izq - 10} y={sy(v)} className={estilos.marcaY}>
                {formatearEntero(v)}
              </text>
            </g>
          ))}

          {/* Eje X */}
          {marcasX.map(({ x, texto }) => (
            <text key={x} x={sx(x)} y={ALTO - M.aba + 20} className={estilos.marcaX}>
              {texto}
            </text>
          ))}

          {/* Títulos de los ejes (PA-09.3) */}
          <text x={0} y={14} className={estilos.tituloEje}>
            Unidades vendidas ({unidad})
          </text>
          <text x={M.izq + ancho / 2} y={ALTO - 6} className={`${estilos.tituloEje} ${estilos.tituloEjeX}`}>
            Período ({periodo})
          </text>

          {/* Zona de proyección */}
          <rect
            x={sx(n + 0.5)}
            y={M.arr}
            width={anchoLienzo - M.der - sx(n + 0.5)}
            height={alto}
            className={estilos.zonaProyeccion}
          />
          <line x1={sx(n + 0.5)} x2={sx(n + 0.5)} y1={M.arr} y2={M.arr + alto} className={estilos.divisor} />
          {!zonaAngosta && (
            <text x={sx(n + 0.5) + 8} y={M.arr + 14} className={estilos.textoZona}>
              Proyección
            </text>
          )}

          {/* Recta de tendencia */}
          <line x1={sx(1)} y1={sy(a + b)} x2={sx(xMax)} y2={sy(a + b * xMax)} className={estilos.recta} />

          {/* Series */}
          <path d={lineaProyeccion} className={estilos.lineaProyeccion} />
          <path d={lineaHistorica} className={estilos.lineaHistorica} />

          {historicos.map((p) => (
            <circle key={`h${p.x}`} cx={sx(p.x)} cy={sy(p.y)} r={activo === p.x ? 6 : 4.5} className={estilos.puntoHistorico} />
          ))}
          {proyectados.map((p) => (
            <circle
              key={`p${p.x}`}
              cx={sx(p.x)}
              cy={sy(p.unidades)}
              r={activo === p.x ? 6 : 4.5}
              className={p.valida ? estilos.puntoProyeccion : estilos.puntoNoValido}
            />
          ))}

          {/* Etiquetas directas: último real y último proyectado */}
          <text x={sx(ultimo.x)} y={sy(ultimo.y) - 12} className={estilos.etiquetaDirecta}>
            {formatearEntero(ultimo.y)}
          </text>
          {proyectados.length > 0 && (
            <text
              x={sx(proyectados[proyectados.length - 1].x)}
              y={sy(proyectados[proyectados.length - 1].unidades) - 12}
              className={estilos.etiquetaDirecta}
            >
              {formatearEntero(proyectados[proyectados.length - 1].unidades)}
            </text>
          )}

          {/* Cruz de lectura */}
          {activo !== null && (
            <line x1={sx(activo)} x2={sx(activo)} y1={M.arr} y2={M.arr + alto} className={estilos.cruz} />
          )}

          {/* Zona sensible al puntero (más grande que las marcas) */}
          <rect
            x={M.izq}
            y={M.arr}
            width={ancho}
            height={alto}
            fill="transparent"
            onPointerMove={moverPuntero}
            onPointerDown={moverPuntero}
            onPointerLeave={() => setActivo(null)}
          />
        </svg>

        {activo !== null && (
          <div
            className={estilos.tooltip}
            style={{
              left: `${izquierdaTooltip}%`,
              transform: tooltipDentro
                ? `translateX(-${izquierdaTooltip}%)`
                : izquierdaTooltip > 70
                  ? "translateX(calc(-100% - 12px))"
                  : "translateX(12px)",
            }}
            role="status"
          >
            <strong>
              X = {activo} · {(historicoActivo ?? proyectadoActivo)?.etiqueta}
            </strong>
            {historicoActivo && (
              <span>
                <i className={`${estilos.muestra} ${estilos.muestraHistorica}`} /> Real:{" "}
                <b>
                  {formatearEntero(historicoActivo.y)} {unidad}
                </b>
              </span>
            )}
            {proyectadoActivo && (
              <span>
                <i
                  className={`${estilos.muestra} ${proyectadoActivo.valida ? estilos.muestraProyeccion : estilos.muestraNoValida}`}
                />{" "}
                Proyectado:{" "}
                <b>
                  {formatearEntero(proyectadoActivo.unidades)} {unidad}
                </b>
                {!proyectadoActivo.valida && " (no válida)"}
              </span>
            )}
            {rectaActiva !== null && (
              <span>
                <i className={`${estilos.muestra} ${estilos.muestraRecta}`} /> Recta:{" "}
                <b>{formatearDecimal(proyectadoActivo ? proyectadoActivo.recta : rectaActiva, 2)}</b>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
