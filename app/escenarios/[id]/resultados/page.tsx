import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import {
  DECIMALES_COEFICIENTES,
  calcularCoeficientes,
  ecuacionTexto,
  interpretacion,
} from "@/lib/calculo/minimosCuadrados";
import { proyectar } from "@/lib/calculo/proyeccion";
import { formatearDecimal, formatearEntero } from "@/lib/formato";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import Migas from "@/app/_componentes/Migas";
import GraficoTendencia from "./GraficoTendencia";
import TablaProyeccion from "./TablaProyeccion";
import estilos from "./resultados.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resultados" };

const coeficiente = (valor: Parameters<typeof formatearDecimal>[0]) =>
  formatearDecimal(valor, DECIMALES_COEFICIENTES, { sinCerosSobrantes: true });

export default async function ResultadosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      ventas: { orderBy: { x: "asc" } },
      lineas: { where: { parentId: null }, orderBy: { orden: "asc" } },
    },
  });
  if (!escenario) notFound();

  const { empresa } = escenario;
  const unidad = empresa.unidadMedida;
  const unidades = escenario.ventas.map((v) => v.unidades);
  const tipo = NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo;

  // CP-12 y CP-11: se muestran todos los motivos a la vez.
  const erroresHistoricos = validarParaCalculo(unidades);
  const erroresLineas = validarParticipacion(
    escenario.lineas.map((l) => ({ participacion: l.participacion.toString() })),
  );

  const encabezado = (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: escenario.nombre, href: `/escenarios/${escenario.id}` },
          { texto: "Resultados" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Resultados</h1>
          <div className="etiquetas">
            <span className="insignia insignia-primaria">{tipo}</span>
            <span className="insignia">Horizonte: {escenario.horizonte} períodos</span>
            <span className="insignia">Unidad: {unidad}</span>
          </div>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/escenarios/${escenario.id}/historicos`} className="boton boton-secundario">
            Editar históricos
          </Link>
          <Link href={`/escenarios/${escenario.id}/lineas`} className="boton boton-secundario">
            Editar líneas
          </Link>
        </div>
      </div>
    </>
  );

  if (erroresHistoricos.length > 0 || erroresLineas.length > 0) {
    return (
      <>
        {encabezado}
        <section className={`tarjeta ${estilos.bloqueo}`}>
          <div className="tarjeta-cabecera">
            <div>
              <h2>No se puede calcular todavía</h2>
              <p>Corrija {erroresHistoricos.length + erroresLineas.length === 1 ? "este motivo" : "estos motivos"} para obtener la ecuación y la proyección.</p>
            </div>
          </div>
          <ul className={estilos.motivos}>
            {erroresHistoricos.map((error) => (
              <li key={error}>
                <span className="insignia insignia-error">! Ventas históricas</span>
                <span>{error}</span>
                <Link href={`/escenarios/${escenario.id}/historicos`} className="boton boton-secundario boton-pequeno">
                  Corregir
                </Link>
              </li>
            ))}
            {erroresLineas.map((error) => (
              <li key={error}>
                <span className="insignia insignia-error">! Líneas de producto</span>
                <span>{error}</span>
                <Link href={`/escenarios/${escenario.id}/lineas`} className="boton boton-secundario boton-pequeno">
                  Corregir
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }

  const { sumatorias, a, b } = calcularCoeficientes(unidades);
  const proyeccion = proyectar(a, b, unidades.length, escenario.horizonte);
  const validas = proyeccion.periodos.filter((p) => p.valida).length;

  return (
    <>
      {encabezado}

      <section className="tarjeta ecuacion-tarjeta">
        <h2>Ecuación de mínimos cuadrados</h2>
        <p className="ecuacion-texto">{ecuacionTexto(a, b)}</p>
        <p className="ecuacion-interpretacion">{interpretacion(a, b, unidad)}.</p>
      </section>

      <div className="indicadores">
        <div className="indicador">
          <div className="indicador-titulo">Pendiente (b)</div>
          <div className="indicador-valor">{coeficiente(b)}</div>
          <div className="indicador-detalle">{unidad} por período</div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Intersección (a)</div>
          <div className="indicador-valor">{coeficiente(a)}</div>
          <div className="indicador-detalle">{unidad} en X = 0</div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Períodos históricos</div>
          <div className="indicador-valor">{formatearEntero(sumatorias.n)}</div>
          <div className="indicador-detalle">ΣY = {formatearEntero(sumatorias.sumY)} {unidad}</div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Total proyectado</div>
          <div className="indicador-valor">{formatearEntero(proyeccion.total)}</div>
          <div className="indicador-detalle">
            {unidad} · {validas} de {proyeccion.periodos.length} períodos válidos
          </div>
        </div>
      </div>

      <section className="tarjeta">
        <div className="tarjeta-cabecera">
          <div>
            <h2>Tendencia y proyección</h2>
            <p>Pase el cursor sobre el gráfico para ver los valores de cada período.</p>
          </div>
        </div>
        <GraficoTendencia
          historicos={escenario.ventas.map((v) => ({
            x: v.x,
            etiqueta: v.etiqueta || `Período ${v.x}`,
            y: v.unidades,
          }))}
          proyectados={proyeccion.periodos.map((p) => ({
            x: p.x,
            recta: p.valorExacto.toNumber(),
            unidades: p.unidades.toNumber(),
            valida: p.valida,
          }))}
          a={a.toNumber()}
          b={b.toNumber()}
          unidad={unidad}
        />
      </section>

      <div id="proyeccion">
        <TablaProyeccion proyeccion={proyeccion} unidad={unidad} />
      </div>

      <div className="rejilla">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Tabla de cálculo</h2>
              <p>X = 1..n consecutiva; Y = unidades vendidas.</p>
            </div>
          </div>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th className="numero">X</th>
                  <th>Período</th>
                  <th className="numero">Y ({unidad})</th>
                  <th className="numero">X²</th>
                  <th className="numero">XY</th>
                </tr>
              </thead>
              <tbody>
                {escenario.ventas.map((venta) => (
                  <tr key={venta.id}>
                    <td className="numero">{venta.x}</td>
                    <td>{venta.etiqueta || `Período ${venta.x}`}</td>
                    <td className="numero">{formatearEntero(venta.unidades)}</td>
                    <td className="numero">{formatearEntero(venta.x * venta.x)}</td>
                    <td className="numero">{formatearEntero(venta.x * venta.unidades)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th className="numero">{formatearEntero(sumatorias.sumX)}</th>
                  <th>Totales (Σ)</th>
                  <th className="numero">{formatearEntero(sumatorias.sumY)}</th>
                  <th className="numero">{formatearEntero(sumatorias.sumX2)}</th>
                  <th className="numero">{formatearEntero(sumatorias.sumXY)}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="tarjeta">
          <h2>Sumatorias y coeficientes</h2>
          <dl className="datos">
            <dt>n</dt>
            <dd>{formatearEntero(sumatorias.n)}</dd>
            <dt>ΣX</dt>
            <dd>{formatearEntero(sumatorias.sumX)}</dd>
            <dt>ΣY</dt>
            <dd>{formatearEntero(sumatorias.sumY)}</dd>
            <dt>ΣX²</dt>
            <dd>{formatearEntero(sumatorias.sumX2)}</dd>
            <dt>ΣXY</dt>
            <dd>{formatearEntero(sumatorias.sumXY)}</dd>
            <dt>b</dt>
            <dd>{coeficiente(b)}</dd>
            <dt>a</dt>
            <dd>{coeficiente(a)}</dd>
          </dl>
          <div className={estilos.formulas}>
            <p>b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)</p>
            <p>a = (ΣY − b·ΣX) / n</p>
          </div>
        </section>
      </div>
    </>
  );
}
