import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { crearEscenario, duplicarEscenario } from "@/app/escenarios/actions";
import FormularioEscenario from "@/app/escenarios/FormularioEscenario";

export const dynamic = "force-dynamic";

export default async function FichaEmpresaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const empresa = await prisma.empresa.findUnique({
    where: { id },
    include: {
      escenarios: {
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { ventas: true } } },
      },
    },
  });
  if (!empresa) notFound();

  return (
    <>
      <p>
        <Link href="/empresas">← Empresas</Link>
      </p>
      <h1>{empresa.nombre}</h1>

      <section className="tarjeta">
        <h2>Datos de la empresa</h2>
        <dl className="datos">
          <dt>Nombre</dt>
          <dd>{empresa.nombre}</dd>
          <dt>Unidad de medida</dt>
          <dd>{empresa.unidadMedida}</dd>
          <dt>Moneda</dt>
          <dd>{empresa.moneda}</dd>
        </dl>
        <Link href={`/empresas/${empresa.id}/editar`}>Editar empresa</Link>
      </section>

      <section className="tarjeta" id="escenarios">
        <h2>Escenarios</h2>
        {empresa.escenarios.length === 0 ? (
          <p>Esta empresa todavía no tiene escenarios.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo de período</th>
                <th className="numero">Horizonte</th>
                <th className="numero">N.º de períodos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {empresa.escenarios.map((escenario) => (
                <tr key={escenario.id}>
                  <td>{escenario.nombre}</td>
                  <td>
                    {NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo}
                  </td>
                  <td className="numero">{escenario.horizonte}</td>
                  <td className="numero">{escenario._count.ventas}</td>
                  <td className="acciones">
                    <Link href={`/escenarios/${escenario.id}`}>Abrir</Link>
                    <Link href={`/escenarios/${escenario.id}#editar`}>Editar</Link>
                    <form action={duplicarEscenario.bind(null, escenario.id)} className="en-linea">
                      <button type="submit" className="enlace">
                        Duplicar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h3>Nuevo escenario</h3>
        <FormularioEscenario
          accion={crearEscenario.bind(null, empresa.id)}
          textoBoton="Crear escenario"
        />
      </section>
    </>
  );
}
