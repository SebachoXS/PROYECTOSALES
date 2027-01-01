import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import Migas from "@/app/_componentes/Migas";
import { etiquetasProyectadas } from "@/lib/calculo/etiquetas";
import type { TipoPeriodo } from "@/lib/constantes";
import { obtenerCalculo } from "@/lib/escenarios/calcular";
import { formatearDecimal, formatearEntero } from "@/lib/formato";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { AvisoConfiabilidad, IndicadorConfiabilidad } from "../Confiabilidad";
import InsigniaCoeficientes from "../InsigniaCoeficientes";
import MotivosBloqueo from "../MotivosBloqueo";
import PestanasCalculo from "../PestanasCalculo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resumen" };

const importe = (valor: Parameters<typeof formatearDecimal>[0]) => formatearDecimal(valor, 2);

export default async function ResumenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const datos = await obtenerCalculo(id);
  if (!datos) notFound();

  const { escenario, resultado } = datos;
  const { empresa } = escenario;
  const { moneda, unidadMedida: unidad } = empresa;

  const encabezado = (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: escenario.nombre, href: `/escenarios/${escenario.id}` },
          { texto: "Resumen" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Resumen del presupuesto</h1>
          <div className="etiquetas">
            <span className="insignia insignia-primaria">
              {NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo}
            </span>
            <span className="insignia">Horizonte: {escenario.horizonte} períodos</span>
            <span className="insignia">Unidad: {unidad}</span>
            <span className="insignia">Moneda: {moneda}</span>
            <InsigniaCoeficientes tipo={escenario.tipoCoeficientes} />
          </div>
        </div>
      </div>
      <PestanasCalculo escenarioId={escenario.id} activa="resumen" />
    </>
  );

  if (!resultado.listo) {
    return (
      <>
        {encabezado}
        <MotivosBloqueo
          escenarioId={escenario.id}
          motivos={resultado.motivos}
          hayHistorial={escenario._count.calculos > 0}
        />
      </>
    );
  }

  const { presupuesto, resumen, ecuacion, ajuste, proyeccion } = resultado;
  // obtenerCalculo siempre pasa las líneas, así que el motor siempre los devuelve.
  if (!presupuesto || !resumen) throw new Error("El cálculo no devolvió el presupuesto.");

  const manuales = resultado.tipoCoeficientes === "MANUALES";
  const { precioPromedio, crecimiento, lineaLider } = resumen;
  const etiquetas = etiquetasProyectadas(
    escenario.ventas.map((v) => v.etiqueta),
    escenario.horizonte,
  );

  return (
    <>
      {encabezado}

      {proyeccion.advertencias.map((advertencia) => (
        <p key={advertencia} className="aviso">
          {advertencia}
        </p>
      ))}

      <AvisoConfiabilidad ajuste={ajuste} escenarioId={escenario.id} />

      <div className="indicadores">
        <Indicador titulo="Ventas brutas totales" valor={importe(resumen.totalVentas)} detalle={moneda} />
        <Indicador titulo="Unidades totales" valor={formatearEntero(resumen.totalUnidades)} detalle={unidad} />
        {/* Supuesto: se muestra la unidad tal como se registró; no se deduce su singular. */}
        <Indicador
          titulo="Precio promedio"
          valor={precioPromedio ? importe(precioPromedio) : "No aplica"}
          detalle={precioPromedio ? `${moneda} por unidad vendida (${unidad})` : "Sin unidades proyectadas"}
        />
        <Indicador
          titulo="Crecimiento"
          valor={
            crecimiento ? `${crecimiento.greaterThan(0) ? "+" : ""}${formatearDecimal(crecimiento, 2)} %` : "No aplica"
          }
          detalle="Ventas brutas, del primer al último período válido"
        />
        <Indicador
          titulo="Línea líder"
          valor={lineaLider ? lineaLider.nombre : "No aplica"}
          detalle={lineaLider ? `${importe(lineaLider.ventas)} ${moneda}` : "Sin ventas proyectadas"}
        />
        <IndicadorConfiabilidad ajuste={ajuste} manuales={manuales} />
      </div>

      <section className="tarjeta ecuacion-tarjeta">
        <h2>{manuales ? "Ecuación con coeficientes manuales" : "Ecuación de mínimos cuadrados"}</h2>
        <p className="ecuacion-texto">{ecuacion}</p>
      </section>

      <div className="rejilla-2">
        <section className="tarjeta">
          <h2>Unidades por línea</h2>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Línea</th>
                  <th className="numero">Participación</th>
                  <th className="numero">Unidades ({unidad})</th>
                </tr>
              </thead>
              <tbody>
                {presupuesto.lineas.map((linea) => (
                  <tr key={linea.id}>
                    <td className="fuerte">{linea.nombre}</td>
                    <td className="numero">
                      {formatearDecimal(linea.participacion, 2, { sinCerosSobrantes: true })} %
                    </td>
                    <td className="numero">{formatearEntero(linea.totalUnidades)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={2}>Total</th>
                  <th className="numero">{formatearEntero(presupuesto.totalUnidades)}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="tarjeta">
          <h2>Ventas brutas por período</h2>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Período</th>
                  <th className="numero">X</th>
                  <th className="numero">Ventas brutas ({moneda})</th>
                </tr>
              </thead>
              <tbody>
                {presupuesto.totalesPorPeriodo.map((periodo, i) => (
                  <tr key={periodo.x}>
                    <td>{etiquetas[i] ?? `Período ${periodo.x}`}</td>
                    <td className="numero">{periodo.x}</td>
                    <td className="numero">{periodo.ventas === null ? "—" : importe(periodo.ventas)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={2}>Total</th>
                  <th className="numero">{importe(presupuesto.totalVentas)}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>

      <section className="tarjeta" id="controles">
        <div className="tarjeta-cabecera">
          <div>
            <h2>Controles de cuadre</h2>
            <p>Cada total se calcula por dos caminos distintos y debe coincidir.</p>
          </div>
          <Link href={`/escenarios/${escenario.id}/resultados`} className="boton boton-secundario boton-pequeno">
            Ver el detalle
          </Link>
        </div>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Control</th>
                <th className="numero">Obtenido</th>
                <th className="numero">Esperado</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {presupuesto.controles.map((control) => {
                // Los controles de ventas son importes; los demás, unidades enteras.
                const texto = control.nombre.startsWith("Ventas") ? importe : formatearEntero;
                return (
                  <tr key={control.nombre}>
                    <td>{control.nombre}</td>
                    <td className="numero">{texto(control.obtenido)}</td>
                    <td className="numero">{texto(control.esperado)}</td>
                    <td>
                      <span className={control.cuadra ? "insignia insignia-ok" : "insignia insignia-error"}>
                        {control.cuadra ? "Cuadra" : "No cuadra"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Indicador({ titulo, valor, detalle }: { titulo: string; valor: string; detalle: string }) {
  return (
    <div className="indicador">
      <div className="indicador-titulo">{titulo}</div>
      <div className="indicador-valor">{valor}</div>
      <div className="indicador-detalle">{detalle}</div>
    </div>
  );
}
