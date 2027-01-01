import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import { NOMBRES_ORIGEN, type OrigenCalculo } from "@/lib/datos/calculos";
import { formatearEntero, formatearFecha } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { IconoGrafico } from "@/app/_componentes/Iconos";
import Migas from "@/app/_componentes/Migas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Historial de cálculos" };

export default async function HistorialCalculosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      calculos: {
        orderBy: { numero: "desc" },
        include: { _count: { select: { lineas: true } } },
      },
    },
  });
  if (!escenario) notFound();
  const { empresa, calculos } = escenario;

  return (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: escenario.nombre, href: `/escenarios/${escenario.id}` },
          { texto: "Historial de cálculos" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Historial de cálculos</h1>
          <p>
            Cada vez que cambian los datos del escenario se guarda un cálculo nuevo con una copia de los datos que
            usó y todos sus resultados. Los anteriores no se modifican.
          </p>
        </div>
        <div className="cabecera-acciones">
          <Link href={`/escenarios/${escenario.id}/resultados`} className="boton">
            <IconoGrafico tamano={16} />
            Cálculo vigente
          </Link>
        </div>
      </div>

      {calculos.length === 0 ? (
        <div className="vacio">
          <span className="vacio-icono">
            <IconoGrafico tamano={26} />
          </span>
          <strong>Todavía no hay cálculos guardados</strong>
          <p>
            El primer cálculo se guarda cuando el escenario tiene al menos 5 períodos y sus líneas suman 100 %.
          </p>
        </div>
      ) : (
        <section className="tarjeta">
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th className="numero">N.º</th>
                  <th>Fecha</th>
                  <th>Motivo</th>
                  <th>Ecuación</th>
                  <th className="numero">Períodos</th>
                  <th className="numero">Horizonte</th>
                  <th className="numero">Total proyectado</th>
                  <th>Estado</th>
                  <th className="acciones">
                    <span className="sr-solo">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {calculos.map((c) => (
                  <tr key={c.id}>
                    <td className="numero fuerte">#{c.numero}</td>
                    <td>{formatearFecha(c.createdAt)}</td>
                    <td>{NOMBRES_ORIGEN[c.origen as OrigenCalculo] ?? c.origen}</td>
                    <td className="fuerte" style={{ whiteSpace: "nowrap" }}>
                      {c.ecuacion}
                      {c.tipoCoeficientes === "MANUALES" && " (manual)"}
                    </td>
                    <td className="numero">{c.n}</td>
                    <td className="numero">{c.horizonte}</td>
                    <td className="numero">
                      {formatearEntero(c.total.toString())} {c.unidadMedida}
                    </td>
                    <td>
                      {c.vigente ? (
                        <span className="insignia insignia-ok">✓ Vigente</span>
                      ) : (
                        <span className="insignia">Anterior</span>
                      )}
                    </td>
                    <td className="acciones">
                      <Link
                        href={
                          c.vigente
                            ? `/escenarios/${escenario.id}/resultados`
                            : `/escenarios/${escenario.id}/resultados?calculo=${c.id}`
                        }
                        className="enlace"
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
