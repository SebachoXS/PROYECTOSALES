import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import type { TipoPeriodo } from "@/lib/constantes";
import Decimal from "decimal.js";
import { calcularAjuste } from "@/lib/calculo";
import { etiquetasProyectadas, NOMBRE_PERIODO_SINGULAR } from "@/lib/calculo/etiquetas";
import { DECIMALES_COEFICIENTES, rectaPorPeriodo } from "@/lib/calculo/minimosCuadrados";
import type { MotivoBloqueo, Presupuesto } from "@/lib/calculo/tipos";
import { NOMBRES_ORIGEN, type OrigenCalculo } from "@/lib/datos/calculos";
import {
  calculoVigente,
  cargarCalculo,
  proyeccionGuardada,
  type CalculoGuardado,
} from "@/lib/datos/consultas";
import { obtenerCalculo } from "@/lib/escenarios/calcular";
import { formatearDecimal, formatearEntero, formatearFecha } from "@/lib/formato";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import Migas from "@/app/_componentes/Migas";
import { AvisoConfiabilidad, IndicadorConfiabilidad } from "../Confiabilidad";
import InsigniaCoeficientes from "../InsigniaCoeficientes";
import MotivosBloqueo from "../MotivosBloqueo";
import PestanasCalculo from "../PestanasCalculo";
import GraficoTendencia from "./GraficoTendencia";
import TablaDistribucion from "./TablaDistribucion";
import TablaProyeccion from "./TablaProyeccion";
import TablaVentasBrutas from "./TablaVentasBrutas";
import estilos from "./resultados.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resultados" };

const coeficiente = (valor: Parameters<typeof formatearDecimal>[0]) =>
  formatearDecimal(valor, DECIMALES_COEFICIENTES, { sinCerosSobrantes: true });

export default async function ResultadosPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ calculo?: string }>;
}) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const { calculo: calculoPedido } = await searchParams;
  const datosCalculo = await obtenerCalculo(id);
  if (!datosCalculo) notFound();

  const { escenario, resultado } = datosCalculo;
  const { empresa } = escenario;

  // Un cálculo anterior (?calculo=id) o el vigente. Todo sale de la base de
  // datos: lo que se ve es exactamente lo que quedó guardado.
  let calculo: CalculoGuardado | null = null;
  let presupuestoActual: Presupuesto | null = null;
  let motivosBloqueo: MotivoBloqueo[] = [];

  if (calculoPedido) {
    calculo = await cargarCalculo(id, calculoPedido);
    if (!calculo) notFound();
  } else if (resultado.listo) {
    presupuestoActual = resultado.presupuesto ?? null;
    const vigente = await calculoVigente(id);
    if ("calculo" in vigente) {
      calculo = vigente.calculo;
    } else {
      motivosBloqueo = vigente.motivos.map((mensaje) => ({
        codigo: "HISTORICOS_INVALIDOS",
        mensaje,
      }));
    }
  } else {
    motivosBloqueo = resultado.motivos;
  }

  const tipoPeriodo = calculo?.tipoPeriodo ?? escenario.tipoPeriodo;
  const tipo = NOMBRES_TIPO_PERIODO[tipoPeriodo as TipoPeriodo] ?? tipoPeriodo;
  const unidad = calculo?.unidadMedida ?? empresa.unidadMedida;
  const totalCalculos = escenario._count.calculos;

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
            {calculo && (
              <span className={calculo.vigente ? "insignia insignia-ok" : "insignia insignia-aviso"}>
                Cálculo #{calculo.numero} · {calculo.vigente ? "vigente" : "anterior"}
              </span>
            )}
            <span className="insignia insignia-primaria">{tipo}</span>
            <span className="insignia">Horizonte: {calculo?.horizonte ?? escenario.horizonte} períodos</span>
            <span className="insignia">Unidad: {unidad}</span>
            <InsigniaCoeficientes tipo={calculo?.tipoCoeficientes ?? escenario.tipoCoeficientes} />
          </div>
        </div>
        <div className="cabecera-acciones">
          {totalCalculos > 0 && (
            <Link href={`/escenarios/${escenario.id}/calculos`} className="boton boton-secundario">
              Historial ({totalCalculos})
            </Link>
          )}
          <Link href={`/escenarios/${escenario.id}/historicos`} className="boton boton-secundario">
            Editar históricos
          </Link>
          <Link href={`/escenarios/${escenario.id}/lineas`} className="boton boton-secundario">
            Editar líneas
          </Link>
        </div>
      </div>
      <PestanasCalculo escenarioId={escenario.id} activa="resultados" />
    </>
  );

  if (!calculo) {
    // CP-12, CP-11 y remanente negativo: se muestran todos los motivos a la vez.
    return (
      <>
        {encabezado}
        <MotivosBloqueo escenarioId={escenario.id} motivos={motivosBloqueo} hayHistorial={totalCalculos > 0} />
      </>
    );
  }

  const proyeccion = proyeccionGuardada(calculo);
  const a = calculo.a.toString();
  const b = calculo.b.toString();
  const sumatorias = {
    n: calculo.n,
    sumX: calculo.sumX.toString(),
    sumY: calculo.sumY.toString(),
    sumX2: calculo.sumX2.toString(),
    sumXY: calculo.sumXY.toString(),
  };
  // Los cálculos antiguos hechos con X centrada como principal se muestran tal cual.
  const centrada = calculo.metodo === "X_CENTRADA";
  const recta = centrada ? rectaPorPeriodo(a, b, calculo.n) : { a, b };
  const periodo = NOMBRE_PERIODO_SINGULAR[calculo.tipoPeriodo] ?? "período";
  const nombreColumna = periodo.charAt(0).toUpperCase() + periodo.slice(1);
  const n = sumatorias.n;
  // R² sale de los históricos del cálculo que se ve, no de los actuales del escenario.
  const manuales = calculo.tipoCoeficientes === "MANUALES";
  const ajuste = manuales ? null : calcularAjuste(calculo.historicos.map((h) => h.unidades));
  // Con coeficientes manuales no se usa: la proyección sale de a y b escritos.
  const paresImpares =
    !manuales &&
    calculo.ecuacionParesImpares !== null &&
    calculo.aParesImpares !== null &&
    calculo.bParesImpares !== null &&
    calculo.sumX2ParesImpares !== null &&
    calculo.sumXYParesImpares !== null &&
    calculo.pasoParesImpares !== null
      ? {
          ecuacion: calculo.ecuacionParesImpares,
          a: calculo.aParesImpares.toString(),
          b: calculo.bParesImpares.toString(),
          sumX2: calculo.sumX2ParesImpares.toString(),
          sumXY: calculo.sumXYParesImpares.toString(),
          par: calculo.pasoParesImpares === 2,
        }
      : null;
  const xs = calculo.historicos.map((h) => h.xCentrada);
  const etiquetasPresupuesto = etiquetasProyectadas(
    escenario.ventas.map((v) => v.etiqueta),
    escenario.horizonte,
  );
  const rangoX = `${formatearEntero(xs[0])} … ${formatearEntero(xs[xs.length - 1])}`;

  return (
    <>
      {encabezado}

      {!calculo.vigente && (
        <p className="aviso">
          Está viendo el cálculo #{calculo.numero} del {formatearFecha(calculo.createdAt)}, que ya no corresponde a
          los datos actuales del escenario.{" "}
          <Link href={`/escenarios/${escenario.id}/resultados`}>Ver el cálculo vigente</Link>
        </p>
      )}

      <AvisoConfiabilidad ajuste={ajuste} escenarioId={escenario.id} />

      <section className="tarjeta ecuacion-tarjeta">
        <h2>{manuales ? "Ecuación con coeficientes manuales" : "Ecuación de mínimos cuadrados"}</h2>
        <p className="ecuacion-texto">{calculo.ecuacion}</p>
        <p className="ecuacion-interpretacion">{calculo.interpretacion}.</p>
        <p className={estilos.guardado}>
          Guardado el {formatearFecha(calculo.createdAt)} ·{" "}
          {NOMBRES_ORIGEN[calculo.origen as OrigenCalculo] ?? calculo.origen}
        </p>
      </section>

      <div className="indicadores">
        <div className="indicador">
          <div className="indicador-titulo">Pendiente (b)</div>
          <div className="indicador-valor">{coeficiente(b)}</div>
          <div className="indicador-detalle">
            {unidad} por {periodo}
          </div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Intersección (a)</div>
          <div className="indicador-valor">{coeficiente(a)}</div>
          <div className="indicador-detalle">{unidad} en X = 0</div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Períodos históricos</div>
          <div className="indicador-valor">{formatearEntero(n)}</div>
          <div className="indicador-detalle">ΣY = {formatearEntero(sumatorias.sumY)} {unidad}</div>
        </div>
        <div className="indicador">
          <div className="indicador-titulo">Total proyectado</div>
          <div className="indicador-valor">{formatearEntero(proyeccion.total)}</div>
          <div className="indicador-detalle">
            {unidad} · {calculo.periodosValidos} de {calculo.horizonte} períodos válidos
          </div>
        </div>
        <IndicadorConfiabilidad ajuste={ajuste} manuales={manuales} />
      </div>

      <section className="tarjeta">
        <div className="tarjeta-cabecera">
          <div>
            <h2>Tendencia y proyección</h2>
            <p>Pase el cursor sobre el gráfico para ver los valores de cada período.</p>
          </div>
        </div>
        <GraficoTendencia
          historicos={calculo.historicos.map((h) => ({
            x: h.x,
            etiqueta: h.etiqueta || `Período ${h.x}`,
            y: h.unidades,
          }))}
          proyectados={proyeccion.periodos.map((p) => ({
            x: p.x,
            etiqueta: p.etiqueta || `Período ${p.x}`,
            recta: p.valorExacto.toNumber(),
            unidades: p.unidades.toNumber(),
            valida: p.valida,
          }))}
          a={Number(recta.a.toString())}
          b={Number(recta.b.toString())}
          unidad={unidad}
          periodo={periodo}
        />
      </section>

      <div className="rejilla">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Tabla de cálculo</h2>
              <p>
                {centrada
                  ? `Cálculo antiguo con X centrada (${rangoX}).`
                  : `X = 1, 2, 3 … ${n} (un número por período).`}{" "}
                Y = unidades vendidas.
              </p>
            </div>
          </div>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Período</th>
                  <th className="numero">X</th>
                  <th className="numero">Y ({unidad})</th>
                  <th className="numero">X²</th>
                  <th className="numero">XY</th>
                </tr>
              </thead>
              <tbody>
                {calculo.historicos.map((fila) => (
                  <tr key={fila.id}>
                    <td>{fila.etiqueta || `Período ${fila.x}`}</td>
                    <td className="numero fuerte">{formatearEntero(centrada ? fila.xCentrada : fila.x)}</td>
                    <td className="numero">{formatearEntero(fila.unidades)}</td>
                    <td className="numero">{formatearEntero(fila.x2.toString())}</td>
                    <td className="numero">{formatearEntero(fila.xy.toString())}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Totales (Σ)</th>
                  <th className="numero">{formatearEntero(sumatorias.sumX)}</th>
                  <th className="numero">{formatearEntero(sumatorias.sumY)}</th>
                  <th className="numero">{formatearEntero(sumatorias.sumX2)}</th>
                  <th className="numero">{formatearEntero(sumatorias.sumXY)}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {manuales ? (
          <section className="tarjeta">
            <h2>Coeficientes ingresados manualmente</h2>
            <p>La proyección usa estos valores en lugar de los calculados con mínimos cuadrados.</p>
            <dl className="datos">
              <dt>a</dt>
              <dd>{formatearDecimal(a, 4, { sinCerosSobrantes: true })}</dd>
              <dt>b</dt>
              <dd>{formatearDecimal(b, 4, { sinCerosSobrantes: true })}</dd>
            </dl>
          </section>
        ) : (
          <section className="tarjeta">
            <h2>Cálculo de los coeficientes</h2>
            <dl className="datos">
              <dt>n</dt>
              <dd>{formatearEntero(n)}</dd>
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
            {centrada ? (
              <div className={estilos.formulas}>
                <p>b = ΣXY / ΣX² = {coeficiente(b)}</p>
                <p>a = ΣY / n = {coeficiente(a)}</p>
              </div>
            ) : (
              <div className={estilos.formulas}>
                <p>b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)</p>
                <p>
                  b = ({n}·{formatearEntero(sumatorias.sumXY)} − {formatearEntero(sumatorias.sumX)}·
                  {formatearEntero(sumatorias.sumY)}) / ({n}·{formatearEntero(sumatorias.sumX2)} −{" "}
                  {formatearEntero(sumatorias.sumX)}²) = {coeficiente(b)}
                </p>
                <p>a = (ΣY − b·ΣX) / n</p>
                <p>
                  a = ({formatearEntero(sumatorias.sumY)} − {coeficiente(b)}·{formatearEntero(sumatorias.sumX)}) /{" "}
                  {n} = {coeficiente(a)}
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      {paresImpares && (
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Método de pares e impares</h2>
              <p>
                {paresImpares.par
                  ? `n = ${n} es par: X va de 2 en 2 (${rangoX}) y ΣX = 0.`
                  : `n = ${n} es impar: el período del medio es X = 0 y X va de 1 en 1 (${rangoX}).`}{" "}
                Con esta ecuación se calcula la proyección.
              </p>
            </div>
          </div>
          <div className="rejilla">
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Período</th>
                    <th className="numero">X</th>
                    <th className="numero">Y ({unidad})</th>
                    <th className="numero">X²</th>
                    <th className="numero">XY</th>
                  </tr>
                </thead>
                <tbody>
                  {calculo.historicos.map((fila) => (
                    <tr key={fila.id}>
                      <td>{fila.etiqueta || `Período ${fila.x}`}</td>
                      <td className="numero fuerte">{formatearEntero(fila.xCentrada)}</td>
                      <td className="numero">{formatearEntero(fila.unidades)}</td>
                      <td className="numero">{formatearEntero(fila.xCentrada * fila.xCentrada)}</td>
                      <td className="numero">{formatearEntero(new Decimal(fila.xCentrada).times(fila.unidades))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Totales (Σ)</th>
                    <th className="numero">0</th>
                    <th className="numero">{formatearEntero(sumatorias.sumY)}</th>
                    <th className="numero">{formatearEntero(paresImpares.sumX2)}</th>
                    <th className="numero">{formatearEntero(paresImpares.sumXY)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div>
              <div className={estilos.formulas}>
                <p>Como ΣX = 0:</p>
                <p>
                  b = ΣXY / ΣX² = {formatearEntero(paresImpares.sumXY)} / {formatearEntero(paresImpares.sumX2)} ={" "}
                  {coeficiente(paresImpares.b)}
                </p>
                <p>
                  a = ΣY / n = {formatearEntero(sumatorias.sumY)} / {n} = {coeficiente(paresImpares.a)}
                </p>
                <p>
                  <strong>{paresImpares.ecuacion}</strong>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <div id="proyeccion">
        {paresImpares ? (
          <TablaProyeccion
            proyeccion={proyeccion}
            unidad={unidad}
            a={paresImpares.a}
            b={paresImpares.b}
            usarXCentrada
            nombrePeriodo={nombreColumna}
            descripcion={`Se proyecta con el método de pares e impares: ${paresImpares.ecuacion}, continuando la X centrada (${proyeccion.periodos
              .map((p) => formatearEntero(p.xCentrada))
              .join(", ")}).`}
          />
        ) : (
          <TablaProyeccion
            proyeccion={proyeccion}
            unidad={unidad}
            a={a}
            b={b}
            usarXCentrada={centrada}
            nombrePeriodo={nombreColumna}
          />
        )}
      </div>

      {presupuestoActual && (
        <>
          <TablaDistribucion
            presupuesto={presupuestoActual}
            unidad={unidad}
            etiquetas={etiquetasPresupuesto}
          />
          <TablaVentasBrutas
            presupuesto={presupuestoActual}
            moneda={empresa.moneda}
            etiquetas={etiquetasPresupuesto}
          />
        </>
      )}
    </>
  );
}
