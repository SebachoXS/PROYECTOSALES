import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAdministrador } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";
import Migas from "@/app/_componentes/Migas";
import { editarUsuario } from "../../actions";
import FormularioUsuario from "../../FormularioUsuario";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar usuario" };

export default async function EditarUsuarioPage({
  params,
}: {
  params: Promise<{ usuarioId: string }>;
}) {
  await exigirAdministrador();
  const { usuarioId } = await params;

  const [usuario, empresas] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        empresas: { select: { empresaId: true } },
      },
    }),
    prisma.empresa.findMany({
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    }),
  ]);

  if (!usuario) notFound();

  return (
    <>
      <Migas
        items={[
          { texto: "Usuarios", href: "/usuarios" },
          { texto: usuario.nombre },
          { texto: "Editar" },
        ]}
      />
      <div className="cabecera">
        <div>
          <h1>Editar usuario</h1>
          <p>
            Actualice el nombre, correo, rol o empresas asignadas. Escriba una contraseña solo si desea
            cambiarla.
          </p>
        </div>
        <Link href="/usuarios" className="boton boton-secundario">
          Volver a usuarios
        </Link>
      </div>

      <section className="tarjeta" style={{ maxWidth: "36rem" }}>
        <FormularioUsuario
          accion={editarUsuario.bind(null, usuario.id)}
          empresas={empresas}
          modo="editar"
          textoBoton="Guardar cambios"
          valoresIniciales={{
            nombre: usuario.nombre,
            correo: usuario.email,
            rol: usuario.rol,
            empresaIds: usuario.empresas.map((e) => e.empresaId),
          }}
        />
      </section>
    </>
  );
}
