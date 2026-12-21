import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { editarEmpresa } from "../../actions";
import FormularioEmpresa from "../../FormularioEmpresa";

export const dynamic = "force-dynamic";

export default async function EditarEmpresaPage({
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
        <Link href={`/empresas/${empresa.id}`}>← {empresa.nombre}</Link>
      </p>
      <h1>Editar empresa</h1>

      <section className="tarjeta">
        <FormularioEmpresa
          accion={editarEmpresa.bind(null, empresa.id)}
          valoresIniciales={{ nombre: empresa.nombre, unidadMedida: empresa.unidadMedida }}
          textoBoton="Guardar cambios"
        />
      </section>
    </>
  );
}
