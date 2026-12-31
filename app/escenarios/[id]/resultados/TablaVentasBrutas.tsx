import { Fragment } from "react";
import type { DetalleItem, Presupuesto } from "@/lib/calculo/tipos";
import { formatearDecimal } from "@/lib/formato";
import estilos from "./resultados.module.css";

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
            {presupuesto.lineas.some((l) => l.subcategorias.length > 0) &&
              " Una línea con subcategorías suma las ventas de estas; su propio precio no se usa."}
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
              <Fragment key={linea.id}>
                <Fila item={linea} sinPrecio={linea.subcategorias.length > 0} />
                {linea.subcategorias.map((sub) => (
                  <Fila key={sub.id} item={sub} hija />
                ))}
              </Fragment>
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

/** Fila de una línea o, con sangría, de una subcategoría. */
function Fila({ item, hija = false, sinPrecio = false }: { item: DetalleItem; hija?: boolean; sinPrecio?: boolean }) {
  return (
    <tr className={hija ? estilos.filaHija : undefined}>
      <td className={hija ? undefined : "fuerte"}>{item.nombre}</td>
      <td className="numero">{sinPrecio ? "—" : importe(item.precio)}</td>
      {item.periodos.map((celda) => (
        <td key={celda.x} className="numero">
          {importe(celda.ventas)}
        </td>
      ))}
      <td className={hija ? "numero" : "numero fuerte"}>{importe(item.totalVentas)}</td>
    </tr>
  );
}
