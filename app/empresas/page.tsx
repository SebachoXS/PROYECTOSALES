import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { crearEmpresa } from "./actions";
import FormularioEmpresa from "./FormularioEmpresa";

export const dynamic = "force-dynamic";

export default async function EmpresasPage() {
  const empresas = await prisma.empresa.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { escenarios: true } } },
  });

  return (
    <>
      <h1>Empresas</h1>

      {empresas.length === 0 ? (
        <p>Todavía no hay empresas registradas.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Unidad de medida</th>
              <th>Moneda</th>
              <th className="numero">N.º de escenarios</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empresas.map((empresa) => (
              <tr key={empresa.id}>
                <td>{empresa.nombre}</td>
                <td>{empresa.unidadMedida}</td>
                <td>{empresa.moneda}</td>
                <td className="numero">{empresa._count.escenarios}</td>
                <td className="acciones">
                  <Link href={`/empresas/${empresa.id}`}>Ver</Link>
                  <Link href={`/empresas/${empresa.id}/editar`}>Editar</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <section className="tarjeta">
        <h2>Nueva empresa</h2>
        <FormularioEmpresa accion={crearEmpresa} textoBoton="Registrar empresa" />
      </section>
    </>
  );
}
