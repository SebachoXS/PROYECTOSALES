import { formatearDecimal, formatearEntero } from "@/lib/formato";
import { ecuacionAplicada } from "@/lib/calculo/minimosCuadrados";
import type { Proyeccion } from "@/lib/calculo/tipos";
import estilos from "./resultados.module.css";

type Props = {
  proyeccion: Proyeccion;
  unidad: string;
  /** Coeficientes de la ecuación con que se proyecta (columna "Ecuación aplicada"). */
  a: string;
  b: string;
  /** Proyectar con la X centrada del método de pares e impares. */
  usarXCentrada?: boolean;
  /** Encabezado de la columna del período (p. ej. "Mes"). */
  nombrePeriodo?: string;
  /** Texto bajo el título que explica con qué ecuación se proyecta. */
  descripcion?: string;
};

/** Tabla de proyección de unidades para X = n+1 … n+h (Server Component). */
export default function TablaProyeccion({
  proyeccion,
  unidad,
  a,
  b,
  usarXCentrada = false,
  nombrePeriodo = "Período",
  descripcion,
}: Props) {
  const { periodos, total, advertencias } = proyeccion;

  return (
    <section className="tarjeta">
      <div className="tarjeta-cabecera">
        <div>
          <h2>Proyección de unidades</h2>
          {descripcion && <p>{descripcion}</p>}
          <p>Unidades = a + bX redondeado al entero (HALF_UP). Las negativas no entran al total.</p>
        </div>
      </div>

      {advertencias.length > 0 && (
        <ul className={estilos.advertencias}>
          {advertencias.map((advertencia) => (
            <li key={advertencia} className="aviso">
              {advertencia}
            </li>
          ))}
        </ul>
      )}

      <div className="tabla-contenedor">
        <table className="tabla">
          <thead>
            <tr>
              <th>{nombrePeriodo}</th>
              <th className="numero">X</th>
              <th>Ecuación aplicada</th>
              <th className="numero">Valor de la recta (a + bX)</th>
              <th className="numero">Unidades proyectadas</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {periodos.map((periodo) => (
              <tr key={periodo.x} className={periodo.valida ? undefined : estilos.noValida}>
                <td>{periodo.etiqueta ?? `Período ${periodo.x}`}</td>
                <td className="numero fuerte">{usarXCentrada ? periodo.xCentrada : periodo.x}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {ecuacionAplicada(a, b, usarXCentrada ? periodo.xCentrada : periodo.x)}
                </td>
                <td className="numero">{formatearDecimal(periodo.valorExacto, 2)}</td>
                <td className="numero fuerte">
                  {formatearEntero(periodo.unidades)} {unidad}
                </td>
                <td>
                  {periodo.valida ? (
                    <span className="insignia insignia-ok">✓ Válida</span>
                  ) : (
                    <span className="insignia insignia-error">✕ No válida: negativa</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={4}>Total (solo períodos válidos)</th>
              <th className="numero">
                {formatearEntero(total)} {unidad}
              </th>
              <th></th>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
