import Link from "next/link";
import type { Rol } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth/sesion";
import { NOMBRES_ROL } from "@/lib/validaciones/usuario";
import { IconoCheck, IconoLapiz, IconoUsuarios } from "@/app/_componentes/Iconos";
import { crearUsuario } from "./actions";
import FormularioUsuario from "./FormularioUsuario";

export const dynamic = "force-dynamic";
export const metadata = { title: "Usuarios" };

const CLASE_ROL: Record<Rol, string> = {
  ADMINISTRADOR: "insignia insignia-primaria",
  ANALISTA: "insignia insignia-ok",
  GERENTE: "insignia",
};

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ actualizado?: string }>;
}) {
  const { actualizado } = await searchParams;
  await exigirAdministrador();

  const [usuarios, empresas] = await Promise.all([
    prisma.usuario.findMany({
      orderBy: { nombre: "asc" },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        empresas: {
          orderBy: { empresa: { nombre: "asc" } },
          select: { empresa: { select: { id: true, nombre: true } } },
        },
      },
    }),
    prisma.empresa.findMany({
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    }),
  ]);

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Usuarios</h1>
          <p>
            Administre cuentas, roles y empresas asignadas. Las contraseñas se guardan como hash bcrypt.
          </p>
        </div>
        <span className="insignia">
          {usuarios.length} {usuarios.length === 1 ? "usuario" : "usuarios"}
        </span>
      </div>

      {actualizado && (
        <p className="exito" role="status">
          Cambios del usuario guardados correctamente.
        </p>
      )}

      <div className="rejilla">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <div>
              <h2>Usuarios registrados</h2>
              <p>Analistas y gerentes solo acceden a sus empresas asignadas.</p>
            </div>
          </div>

          {usuarios.length === 0 ? (
            <div className="vacio">
              <span className="vacio-icono">
                <IconoUsuarios tamano={26} />
              </span>
              <strong>Todavía no hay usuarios registrados</strong>
              <p>Cree el primer usuario con el formulario de la derecha.</p>
            </div>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Empresas</th>
                    <th className="acciones">
                      <span className="sr-solo">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => {
                    const rol = usuario.rol as Rol;
                    const nombresEmpresas = usuario.empresas.map((e) => e.empresa.nombre);
                    return (
                      <tr key={usuario.id}>
                        <td className="fuerte">{usuario.nombre}</td>
                        <td>{usuario.email}</td>
                        <td>
                          <span className={CLASE_ROL[rol] ?? "insignia"}>
                            {NOMBRES_ROL[rol] ?? usuario.rol}
                          </span>
                        </td>
                        <td>
                          {rol === "ADMINISTRADOR" ? (
                            <span className="ayuda">Todas</span>
                          ) : nombresEmpresas.length > 0 ? (
                            nombresEmpresas.join(", ")
                          ) : (
                            <span className="ayuda">Sin asignar</span>
                          )}
                        </td>
                        <td className="acciones">
                          <Link
                            href={`/usuarios/${usuario.id}/editar`}
                            className="enlace"
                          >
                            <IconoLapiz tamano={15} />
                            Editar
                          </Link>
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
              <h2>Nuevo usuario</h2>
              <p>Asigne un rol y, para analista o gerente, al menos una empresa.</p>
            </div>
          </div>
          <FormularioUsuario
            accion={crearUsuario}
            empresas={empresas}
            modo="crear"
            textoBoton="Crear usuario"
          />
        </section>
      </div>

      {actualizado && (
        <div className="aviso-flotante" role="status">
          <IconoCheck /> Usuario actualizado
        </div>
      )}
    </>
  );
}
