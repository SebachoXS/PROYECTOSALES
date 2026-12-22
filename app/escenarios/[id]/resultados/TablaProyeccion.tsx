import { formatearDecimal, formatearEntero } from "@/lib/formato";
import type { Proyeccion } from "@/lib/calculo/tipos";
import estilos from "./resultados.module.css";

type Props = {
  proyeccion: Proyeccion;
  unidad: string;
};

/** Tabla de proyección de unidades para X = n+1 … n+h (Server Component). */
export default function TablaProyeccion({ proyeccion, unidad }: Props) {
  const { periodos, total, advertencias } = proyeccion;

  return (
    <section className="tarjeta">
      <h2>Proyección de unidades</h2>

      {advertencias.length > 0 && (
        <ul className={estilos.advertencias}>
          {advertencias.map((advertencia) => (
            <li key={advertencia}>{advertencia}</li>
          ))}
        </ul>
      )}

      <table className="tabla">
        <thead>
          <tr>
            <th>Período</th>
            <th className="numero">Valor de la recta (a + bX)</th>
            <th className="numero">Unidades proyectadas</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {periodos.map((periodo) => (
            <tr key={periodo.x} className={periodo.valida ? undefined : estilos.noValida}>
              <td>
                X = {periodo.x} · Período {periodo.x}
              </td>
              <td className="numero">{formatearDecimal(periodo.valorExacto, 2)}</td>
              <td className="numero">
                {formatearEntero(periodo.unidades)} {unidad}
              </td>
              <td>{periodo.valida ? "Válida" : "No válida: negativa"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={2}>Total (solo períodos válidos)</th>
            <th className="numero">
              {formatearEntero(total)} {unidad}
            </th>
            <th></th>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
