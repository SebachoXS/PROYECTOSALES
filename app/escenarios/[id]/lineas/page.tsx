import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";
import Migas from "@/app/_componentes/Migas";
import { guardarLineas } from "./actions";
import { filaEditable } from "./filas";
import TablaLineas from "./TablaLineas";
import estilos from "./lineas.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Líneas de producto" };

export default async function LineasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      lineas: {
        where: { parentId: null },
        orderBy: { orden: "asc" },
        include: { _count: { select: { hijos: true } } },
      },
    },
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
          { texto: "Líneas de producto" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Líneas de producto</h1>
          <p>Participación de cada línea en las ventas (debe sumar exactamente 100 %) y su precio en USD.</p>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/escenarios/${escenario.id}/historicos`} className="boton boton-secundario">
            ← Históricos
          </Link>
          <Link href={`/escenarios/${escenario.id}/resultados`} className="boton">
            Calcular →
          </Link>
        </div>
      </div>

      <section className="tarjeta">
        <TablaLineas
          tipo="linea"
          guardarFilas={guardarLineas.bind(null, escenario.id)}
          rutaSubcategorias={`/escenarios/${escenario.id}/lineas`}
          filasIniciales={escenario.lineas.map((l) => ({ ...filaEditable(l), subcategorias: l._count.hijos }))}
        />
        <p className={estilos.nota}>
          La última línea recibe el remanente al distribuir. Con subcategorías, el precio de la categoría no se usa.
        </p>
      </section>
    </>
  );
}
