import { Fragment } from "react";
import type { DetalleItem, Presupuesto } from "@/lib/calculo/tipos";
import { formatearDecimal, formatearEntero } from "@/lib/formato";
import estilos from "./resultados.module.css";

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
  // Controles de unidades: el total y las subcategorías de cada línea. Si alguno falla, se muestra ese.
  const controles = presupuesto.controles.filter((c) => !c.nombre.startsWith("Ventas"));
  const controlUnidades = controles.find((c) => !c.cuadra) ?? controles[0];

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
              <Fragment key={linea.id}>
                <Fila item={linea} />
                {linea.subcategorias.map((sub) => (
                  <Fila key={sub.id} item={sub} hija />
                ))}
              </Fragment>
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

/** Fila de una línea o, con sangría, de una subcategoría (su % es sobre la línea). */
function Fila({ item, hija = false }: { item: DetalleItem; hija?: boolean }) {
  return (
    <tr className={hija ? estilos.filaHija : undefined}>
      <td className={hija ? undefined : "fuerte"}>{item.nombre}</td>
      <td className="numero">{formatearDecimal(item.participacion, 2, { sinCerosSobrantes: true })} %</td>
      {item.periodos.map((celda) => (
        <td key={celda.x} className="numero">
          {celda.unidades === null ? "—" : formatearEntero(celda.unidades)}
        </td>
      ))}
      <td className={hija ? "numero" : "numero fuerte"}>{formatearEntero(item.totalUnidades)}</td>
    </tr>
  );
}
