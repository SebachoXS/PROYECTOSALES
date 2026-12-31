import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";
import Migas from "@/app/_componentes/Migas";
import TablaHistoricos from "./TablaHistoricos";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ventas históricas" };

export default async function HistoricosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: { empresa: true, ventas: { orderBy: { x: "asc" } } },
  });
  if (!escenario) notFound();
  const { empresa } = escenario;

  return (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: escenario.nombre, href: `/escenarios/${escenario.id}` },
          { texto: "Ventas históricas" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Ventas históricas</h1>
          <p>
            Unidades vendidas por período, en <strong>{empresa.unidadMedida}</strong>. X se asigna sola: 1, 2, 3…
            sin huecos.
          </p>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/escenarios/${escenario.id}/lineas`} className="boton boton-secundario">
            Siguiente: líneas →
          </Link>
        </div>
      </div>

      <section className="tarjeta">
        <TablaHistoricos
          escenarioId={escenario.id}
          unidadMedida={empresa.unidadMedida}
          filasIniciales={escenario.ventas.map((v) => ({
            etiqueta: v.etiqueta ?? "",
            unidades: String(v.unidades),
          }))}
        />
      </section>
    </>
  );
}
