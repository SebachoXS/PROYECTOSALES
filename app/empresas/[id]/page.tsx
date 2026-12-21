import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FichaEmpresaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const empresa = await prisma.empresa.findUnique({ where: { id } });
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
        {/* La lista y el formulario de escenarios se agregan en HU-03 (TI-03.1). */}
        <p>Los escenarios de presupuesto de esta empresa aparecerán aquí.</p>
      </section>
    </>
  );
}
