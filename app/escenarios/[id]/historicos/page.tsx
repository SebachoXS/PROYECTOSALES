import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TablaHistoricos from "./TablaHistoricos";

export const dynamic = "force-dynamic";

export default async function HistoricosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: { empresa: true, ventas: { orderBy: { x: "asc" } } },
  });
  if (!escenario) notFound();

  return (
    <>
      <p>
        <Link href={`/escenarios/${escenario.id}`}>← Escenario {escenario.nombre}</Link>
      </p>
      <h1>Ventas históricas</h1>
      <p>
        {escenario.empresa.nombre} · escenario «{escenario.nombre}» · unidad:{" "}
        <strong>{escenario.empresa.unidadMedida}</strong>
      </p>

      <section className="tarjeta">
        <TablaHistoricos
          escenarioId={escenario.id}
          unidadMedida={escenario.empresa.unidadMedida}
          filasIniciales={escenario.ventas.map((v) => ({
            etiqueta: v.etiqueta ?? "",
            unidades: String(v.unidades),
          }))}
        />
      </section>
    </>
  );
}
