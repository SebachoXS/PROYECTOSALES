import type { Presupuesto } from "@/lib/calculo/tipos";
import { formatearDecimal, formatearEntero } from "@/lib/formato";

type Props = {
  presupuesto: Presupuesto;
  unidad: string;
  /** Etiquetas de cada período proyectado, alineadas con `totalesPorPeriodo`. */
  etiquetas?: string[];
};

/** Tabla de distribución de unidades por línea y período proyectado (Server Component). */
export default function TablaDistribucion({
  presupuesto,
  unidad,
  etiquetas,
}: Props) {
  const controlUnidades =
    presupuesto.controles.find((c) => c.nombre === "Suma de líneas = total proyectado") ??
    presupuesto.controles[0];

  return (
    <section className="tarjeta" id="distribucion">
      <div className="tarjeta-cabecera">
        <div>
          <h2>Distribución por línea</h2>
          <p>
            Unidades repartidas según la participación de cada línea (redondeo HALF_UP; la última recibe el
            remanente). Los períodos no válidos muestran «—».
          </p>
        </div>
        {controlUnidades && (
          <span
            className={controlUnidades.cuadra ? "insignia insignia-ok" : "insignia insignia-error"}
            title={`${controlUnidades.nombre}: obtenido ${formatearEntero(controlUnidades.obtenido)}, esperado ${formatearEntero(controlUnidades.esperado)}`}
          >
            {controlUnidades.cuadra ? "Cuadra" : "No cuadra"}
          </span>
        )}
      </div>

      <div className="tabla-contenedor">
        <table className="tabla">
          <thead>
            <tr>
              <th>Línea</th>
              <th className="numero">%</th>
              {presupuesto.totalesPorPeriodo.map((periodo, i) => (
                <th key={periodo.x} className="numero">
                  {etiquetas?.[i] ?? `Período ${periodo.x}`}
                  <span className="ayuda" style={{ display: "block", fontWeight: 400 }}>
                    X = {periodo.x}
                  </span>
                </th>
              ))}
              <th className="numero">Total ({unidad})</th>
            </tr>
          </thead>
          <tbody>
            {presupuesto.lineas.map((linea) => (
              <tr key={linea.id}>
                <td className="fuerte">{linea.nombre}</td>
                <td className="numero">
                  {formatearDecimal(linea.participacion, 2, { sinCerosSobrantes: true })} %
                </td>
                {linea.periodos.map((celda) => (
                  <td key={celda.x} className="numero">
                    {celda.unidades === null ? "—" : formatearEntero(celda.unidades)}
                  </td>
                ))}
                <td className="numero fuerte">{formatearEntero(linea.totalUnidades)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={2}>Total ({unidad})</th>
              {presupuesto.totalesPorPeriodo.map((periodo) => (
                <th key={periodo.x} className="numero">
                  {periodo.unidades === null ? "—" : formatearEntero(periodo.unidades)}
                </th>
              ))}
              <th className="numero">{formatearEntero(presupuesto.totalUnidades)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
