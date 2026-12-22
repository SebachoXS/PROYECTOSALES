import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { MINIMO_PERIODOS } from "@/lib/validaciones/historicos";
import { crearEscenario, duplicarEscenario } from "@/app/escenarios/actions";
import FormularioEscenario from "@/app/escenarios/FormularioEscenario";
import Migas from "@/app/_componentes/Migas";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const empresa = await prisma.empresa.findUnique({ where: { id }, select: { nombre: true } });
  return { title: empresa?.nombre ?? "Empresa" };
}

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
      <Migas items={[{ texto: "Empresas", href: "/empresas" }, { texto: empresa.nombre }]} />
      <div className="cabecera">
        <div>
          <h1>{empresa.nombre}</h1>
          <div className="etiquetas">
            <span className="insignia insignia-primaria">Unidad: {empresa.unidadMedida}</span>
            <span className="insignia">Moneda: {empresa.moneda}</span>
            <span className="insignia">
              {empresa.escenarios.length} {empresa.escenarios.length === 1 ? "escenario" : "escenarios"}
            </span>
          </div>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/empresas/${empresa.id}/editar`} className="boton boton-secundario">
            Editar empresa
          </Link>
        </div>
      </div>

      <div className="rejilla">
        <section className="tarjeta" id="escenarios">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Escenarios de presupuesto</h2>
              <p>Cada escenario tiene sus propias ventas históricas, líneas y horizonte.</p>
            </div>
          </div>

          {empresa.escenarios.length === 0 ? (
            <div className="vacio">
              <strong>Esta empresa todavía no tiene escenarios</strong>
              Cree el primero con el formulario «Nuevo escenario».
            </div>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Tipo de período</th>
                    <th className="numero">Horizonte</th>
                    <th className="numero">Períodos</th>
                    <th className="acciones">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {empresa.escenarios.map((escenario) => {
                    const n = escenario._count.ventas;
                    return (
                      <tr key={escenario.id}>
                        <td className="fuerte">
                          <Link href={`/escenarios/${escenario.id}`}>{escenario.nombre}</Link>
                        </td>
                        <td>
                          {NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo}
                        </td>
                        <td className="numero">{escenario.horizonte}</td>
                        <td className="numero">
                          <span className={n >= MINIMO_PERIODOS ? "insignia insignia-ok" : "insignia insignia-aviso"}>
                            {n >= MINIMO_PERIODOS ? "✓" : "!"} {n}
                          </span>
                        </td>
                        <td className="acciones">
                          <Link href={`/escenarios/${escenario.id}`} className="enlace">
                            Abrir
                          </Link>
                          <Link href={`/escenarios/${escenario.id}#editar`} className="enlace">
                            Editar
                          </Link>
                          <form action={duplicarEscenario.bind(null, escenario.id)} className="en-linea">
                            <button type="submit" className="enlace">
                              Duplicar
                            </button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Nuevo escenario</h2>
              <p>Nombre único dentro de la empresa.</p>
            </div>
          </div>
          <FormularioEscenario accion={crearEscenario.bind(null, empresa.id)} textoBoton="Crear escenario" />
        </section>
      </div>
    </>
  );
}
