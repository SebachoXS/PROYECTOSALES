import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TablaLineas from "./TablaLineas";
import estilos from "./lineas.module.css";

export const dynamic = "force-dynamic";

export default async function LineasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      lineas: { where: { parentId: null }, orderBy: { orden: "asc" } },
    },
  });
  if (!escenario) notFound();

  return (
    <>
      <p>
        <Link href={`/escenarios/${escenario.id}`}>← Escenario {escenario.nombre}</Link>
      </p>
      <h1>Líneas de producto</h1>
      <p>
        {escenario.empresa.nombre} · escenario «{escenario.nombre}»
      </p>

      <section className="tarjeta">
        <TablaLineas
          escenarioId={escenario.id}
          filasIniciales={escenario.lineas.map((l) => ({
            nombre: l.nombre,
            // Decimal de Prisma → texto con coma decimal para editar.
            participacion: l.participacion.toFixed().replace(".", ","),
            precio: l.precio.toFixed(2).replace(".", ","),
          }))}
        />
        <p className={estilos.nota}>La última línea recibe el remanente al distribuir (Sprint 2).</p>
      </section>
    </>
  );
}
