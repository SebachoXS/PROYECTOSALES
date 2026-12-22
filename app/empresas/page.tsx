import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { crearEmpresa } from "./actions";
import FormularioEmpresa from "./FormularioEmpresa";

export const dynamic = "force-dynamic";
export const metadata = { title: "Empresas" };

export default async function EmpresasPage() {
  const empresas = await prisma.empresa.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { escenarios: true } } },
  });

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Empresas</h1>
          <p>Registre cada empresa con su unidad de medida y prepare sus escenarios de presupuesto.</p>
        </div>
      </div>

      <div className="rejilla">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Empresas registradas</h2>
              <p>
                {empresas.length} {empresas.length === 1 ? "empresa" : "empresas"}
              </p>
            </div>
          </div>

          {empresas.length === 0 ? (
            <div className="vacio">
              <strong>Todavía no hay empresas registradas</strong>
              Registre la primera con el formulario «Nueva empresa».
            </div>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Unidad de medida</th>
                    <th>Moneda</th>
                    <th className="numero">Escenarios</th>
                    <th className="acciones">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {empresas.map((empresa) => (
                    <tr key={empresa.id}>
                      <td className="fuerte">
                        <Link href={`/empresas/${empresa.id}`}>{empresa.nombre}</Link>
                      </td>
                      <td>{empresa.unidadMedida}</td>
                      <td>
                        <span className="insignia">{empresa.moneda}</span>
                      </td>
                      <td className="numero">{empresa._count.escenarios}</td>
                      <td className="acciones">
                        <Link href={`/empresas/${empresa.id}`} className="enlace">
                          Ver
                        </Link>
                        <Link href={`/empresas/${empresa.id}/editar`} className="enlace">
                          Editar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Nueva empresa</h2>
              <p>El nombre no puede repetirse.</p>
            </div>
          </div>
          <FormularioEmpresa accion={crearEmpresa} textoBoton="Registrar empresa" />
        </section>
      </div>
    </>
  );
}
