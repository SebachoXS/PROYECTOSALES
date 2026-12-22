import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  DECIMALES_COEFICIENTES,
  calcularCoeficientes,
  ecuacionTexto,
  interpretacion,
} from "@/lib/calculo/minimosCuadrados";
import { formatearDecimal, formatearEntero } from "@/lib/formato";
import { validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import { proyectar } from "@/lib/calculo/proyeccion";
import TablaProyeccion from "./TablaProyeccion";
import estilos from "./resultados.module.css";

export const dynamic = "force-dynamic";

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

  // CP-12 y CP-11: se muestran todos los motivos a la vez.
  const erroresHistoricos = validarParaCalculo(unidades);
  const erroresLineas = validarParticipacion(
    escenario.lineas.map((l) => ({ participacion: l.participacion.toString() })),
  );

  const encabezado = (
    <>
      <p>
        <Link href={`/escenarios/${escenario.id}`}>← Escenario {escenario.nombre}</Link>
      </p>
      <h1>Resultados</h1>
      <p>
        {empresa.nombre} · escenario «{escenario.nombre}» · unidad: <strong>{unidad}</strong>
      </p>
    </>
  );

  if (erroresHistoricos.length > 0 || erroresLineas.length > 0) {
    return (
      <>
        {encabezado}
        <section className={`tarjeta ${estilos.bloqueo}`}>
          <h2>No se puede calcular todavía</h2>
          <ul>
            {erroresHistoricos.map((error) => (
              <li key={error}>
                {error}{" "}
                <Link href={`/escenarios/${escenario.id}/historicos`}>Corregir ventas históricas</Link>
              </li>
            ))}
            {erroresLineas.map((error) => (
              <li key={error}>
                {error} <Link href={`/escenarios/${escenario.id}/lineas`}>Corregir líneas de producto</Link>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }

  const { sumatorias, a, b } = calcularCoeficientes(unidades);

  return (
    <>
      {encabezado}

      <section className="tarjeta">
        <h2>Tabla de cálculo</h2>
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
              <th>Totales</th>
              <th className="numero">{formatearEntero(sumatorias.sumY)}</th>
              <th className="numero">{formatearEntero(sumatorias.sumX2)}</th>
              <th className="numero">{formatearEntero(sumatorias.sumXY)}</th>
            </tr>
          </tfoot>
        </table>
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
          <dt>b (pendiente)</dt>
          <dd>{coeficiente(b)}</dd>
          <dt>a (intersección)</dt>
          <dd>{coeficiente(a)}</dd>
        </dl>
      </section>

      <section className="tarjeta">
        <h2>Ecuación</h2>
        <p className={estilos.ecuacion}>{ecuacionTexto(a, b)}</p>
        <p className={estilos.interpretacion}>{interpretacion(a, b, unidad)}.</p>
      </section>

      <div id="proyeccion">
        <TablaProyeccion
          proyeccion={proyectar(a, b, unidades.length, escenario.horizonte)}
          unidad={unidad}
        />
      </div>
    </>
  );
}
