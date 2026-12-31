import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import Migas from "@/app/_componentes/Migas";
import { formatearDecimal } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { guardarSubcategorias } from "../actions";
import TablaLineas from "../TablaLineas";
import { filaEditable } from "../filas";
import estilos from "../lineas.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subcategorías" };

export default async function SubcategoriasPage({
  params,
}: {
  params: Promise<{ id: string; lineaId: string }>;
}) {
  const { id, lineaId } = await params;
  await exigirAccesoEscenario(id);
  // Solo líneas de primer nivel de este escenario: una subcategoría no se divide.
  const linea = await prisma.lineaProducto.findFirst({
    where: { id: lineaId, escenarioId: id, parentId: null },
    include: {
      escenario: { include: { empresa: true } },
      hijos: { orderBy: { orden: "asc" } },
    },
  });
  if (!linea) notFound();
  const { escenario } = linea;
  const { empresa } = escenario;

  return (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: escenario.nombre, href: `/escenarios/${escenario.id}` },
          { texto: "Líneas de producto", href: `/escenarios/${escenario.id}/lineas` },
          { texto: linea.nombre },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Subcategorías de {linea.nombre}</h1>
          <p>
            Reparten las unidades de «{linea.nombre}» (
            {formatearDecimal(linea.participacion.toString(), 2, { sinCerosSobrantes: true })} % de las ventas) y deben
            sumar exactamente 100 %. Cada una tiene su propio precio en {empresa.moneda}.
          </p>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/escenarios/${escenario.id}/lineas`} className="boton boton-secundario">
            ← Líneas
          </Link>
          <Link href={`/escenarios/${escenario.id}/resultados`} className="boton">
            Calcular →
          </Link>
        </div>
      </div>

      <section className="tarjeta">
        <TablaLineas
          tipo="subcategoria"
          guardarFilas={guardarSubcategorias.bind(null, escenario.id, linea.id)}
          filasIniciales={linea.hijos.map(filaEditable)}
        />
        <p className={estilos.nota}>
          Con subcategorías, el precio de la categoría no se usa. La última subcategoría recibe el remanente al
          distribuir. Si guarda la tabla vacía, la línea vuelve a usar su propio precio.
        </p>
      </section>
    </>
  );
}
