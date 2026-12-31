import type { Presupuesto } from "@/lib/calculo/tipos";
import { formatearDecimal } from "@/lib/formato";

type Props = {
  presupuesto: Presupuesto;
  /** Moneda de la empresa (p. ej. "USD"). */
  moneda: string;
  /** Etiquetas de cada período proyectado, alineadas con `totalesPorPeriodo`. */
  etiquetas?: string[];
};

const importe = (valor: Parameters<typeof formatearDecimal>[0] | null) =>
  valor === null ? "—" : formatearDecimal(valor, 2);

/** Tabla de ventas brutas (unidades × precio) por línea y período proyectado (Server Component). */
export default function TablaVentasBrutas({ presupuesto, moneda, etiquetas }: Props) {
  const control = presupuesto.controles.find((c) => c.nombre === "Ventas por líneas = ventas por períodos");

  return (
    <section className="tarjeta" id="ventas-brutas">
      <div className="tarjeta-cabecera">
        <div>
          <h2>Ventas brutas por línea</h2>
          <p>
            Importes en {moneda}: unidades de cada línea × su precio. Los períodos no válidos muestran «—» y no
            entran al total.
          </p>
        </div>
        {control && (
          <span
            className={control.cuadra ? "insignia insignia-ok" : "insignia insignia-error"}
            title={`${control.nombre}: obtenido ${importe(control.obtenido)}, esperado ${importe(control.esperado)}`}
          >
            {control.cuadra ? "Cuadra" : "No cuadra"}
          </span>
        )}
      </div>

      {/* tabla-contenedor desplaza la tabla en horizontal cuando no cabe (h = 12). */}
      <div className="tabla-contenedor">
        <table className="tabla">
          <thead>
            <tr>
              <th>Línea</th>
              <th className="numero">Precio ({moneda})</th>
              {presupuesto.totalesPorPeriodo.map((periodo, i) => (
                <th key={periodo.x} className="numero">
                  {etiquetas?.[i] ?? `Período ${periodo.x}`}
                  <span className="ayuda" style={{ display: "block", fontWeight: 400 }}>
                    X = {periodo.x}
                  </span>
                </th>
              ))}
              <th className="numero">Total ({moneda})</th>
            </tr>
          </thead>
          <tbody>
            {presupuesto.lineas.map((linea) => (
              <tr key={linea.id}>
                <td className="fuerte">{linea.nombre}</td>
                <td className="numero">{importe(linea.precio)}</td>
                {linea.periodos.map((celda) => (
                  <td key={celda.x} className="numero">
                    {importe(celda.ventas)}
                  </td>
                ))}
                <td className="numero fuerte">{importe(linea.totalVentas)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={2}>Total ({moneda})</th>
              {presupuesto.totalesPorPeriodo.map((periodo) => (
                <th key={periodo.x} className="numero">
                  {importe(periodo.ventas)}
                </th>
              ))}
              <th className="numero">{importe(presupuesto.totalVentas)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
