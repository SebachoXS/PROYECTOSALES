import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { duplicarEscenario, editarEscenario } from "../actions";
import FormularioEscenario from "../FormularioEscenario";

export const dynamic = "force-dynamic";

export default async function FichaEscenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      _count: { select: { ventas: true, lineas: true } },
    },
  });
  if (!escenario) notFound();

  const { empresa } = escenario;

  return (
    <>
      <p>
        <Link href={`/empresas/${empresa.id}`}>← {empresa.nombre}</Link>
      </p>
      <h1>Escenario: {escenario.nombre}</h1>

      <section className="tarjeta">
        <h2>Datos del escenario</h2>
        <dl className="datos">
          <dt>Empresa</dt>
          <dd>{empresa.nombre}</dd>
          <dt>Unidad de medida</dt>
          <dd>{empresa.unidadMedida}</dd>
          <dt>Tipo de período</dt>
          <dd>{NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo}</dd>
          <dt>Horizonte</dt>
          <dd>{escenario.horizonte} períodos</dd>
          <dt>Períodos históricos</dt>
          <dd>{escenario._count.ventas}</dd>
          <dt>Líneas de producto</dt>
          <dd>{escenario._count.lineas}</dd>
        </dl>
      </section>

      <nav className="tarjeta enlaces-escenario" aria-label="Datos del escenario">
        <Link href={`/escenarios/${escenario.id}/historicos`}>Ventas históricas</Link>
        <Link href={`/escenarios/${escenario.id}/lineas`}>Líneas de producto</Link>
        <Link href={`/escenarios/${escenario.id}/resultados`} className="boton">
          Calcular
        </Link>
      </nav>

      <section className="tarjeta" id="editar">
        <h2>Editar escenario</h2>
        <FormularioEscenario
          accion={editarEscenario.bind(null, escenario.id)}
          valoresIniciales={{
            nombre: escenario.nombre,
            tipoPeriodo: escenario.tipoPeriodo,
            horizonte: String(escenario.horizonte),
          }}
          bloquearTipoPeriodo={escenario._count.ventas > 0}
          textoBoton="Guardar cambios"
        />
      </section>

      <section className="tarjeta">
        <h2>Duplicar</h2>
        <p>Crea una copia independiente con sus ventas históricas y líneas de producto.</p>
        <form action={duplicarEscenario.bind(null, escenario.id)}>
          <button type="submit" className="boton">
            Duplicar escenario
          </button>
        </form>
      </section>
    </>
  );
}
