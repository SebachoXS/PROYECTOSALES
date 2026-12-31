import { notFound } from "next/navigation";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";
import Migas from "@/app/_componentes/Migas";
import { editarEmpresa } from "../../actions";
import FormularioEmpresa from "../../FormularioEmpresa";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar empresa" };

export default async function EditarEmpresaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await exigirAccesoEmpresa(id);
  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) notFound();

  return (
    <>
      <Migas
        items={[
          { texto: "Empresas", href: "/empresas" },
          { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
          { texto: "Editar" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Editar empresa</h1>
          <p>El nombre debe seguir siendo único; la unidad de medida se muestra en todos los resultados.</p>
        </div>
      </div>

      <section className="tarjeta" style={{ maxWidth: "34rem" }}>
        <FormularioEmpresa
          accion={editarEmpresa.bind(null, empresa.id)}
          valoresIniciales={{ nombre: empresa.nombre, unidadMedida: empresa.unidadMedida }}
          textoBoton="Guardar cambios"
        />
      </section>
    </>
  );
}
