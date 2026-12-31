import Link from "next/link";
import { NOMBRES_ACCION, type AccionBitacora } from "@/lib/datos/bitacora";
import { formatearFecha } from "@/lib/formato";
import { NOMBRES_ROL } from "@/lib/validaciones/usuario";
import type { Rol } from "@/lib/constantes";
import { exigirSesion } from "@/lib/auth/sesion";
import { prisma } from "@/lib/prisma";
import { IconoCapas } from "@/app/_componentes/Iconos";

export const dynamic = "force-dynamic";
export const metadata = { title: "Actividad" };

/** Cuántos registros se muestran (los más recientes). */
const LIMITE = 200;

const CLASE_ACCION: Partial<Record<AccionBitacora, string>> = {
  CREAR: "insignia insignia-ok",
  ELIMINAR: "insignia insignia-error",
  CALCULAR: "insignia insignia-primaria",
};

export default async function ActividadPage() {
  const sesion = await exigirSesion();
  // El administrador ve todo; los demás, solo la actividad de sus empresas.
  const filtro =
    sesion.rol === "ADMINISTRADOR" ? {} : { empresaId: { in: sesion.empresaIds } };
  const [registros, total, empresas, escenarios] = await Promise.all([
    prisma.bitacora.findMany({ where: filtro, orderBy: { fecha: "desc" }, take: LIMITE }),
    prisma.bitacora.count({ where: filtro }),
    prisma.empresa.findMany({ select: { id: true } }),
    prisma.escenario.findMany({ select: { id: true } }),
  ]);
  // La bitácora conserva lo eliminado: solo se enlaza lo que todavía existe.
  const empresasVivas = new Set(empresas.map((e) => e.id));
  const escenariosVivos = new Set(escenarios.map((e) => e.id));
  // Quién hizo cada cambio, y los usuarios editados (para enlazarlos).
  const idsUsuarios = new Set<string>();
  for (const r of registros) {
    if (r.usuarioId) idsUsuarios.add(r.usuarioId);
    if (r.entidad === "USUARIO") idsUsuarios.add(r.entidadId);
  }
  const usuarios = new Map(
    (
      await prisma.usuario.findMany({
        where: { id: { in: [...idsUsuarios] } },
        select: { id: true, nombre: true, rol: true },
      })
    ).map((u) => [u.id, u]),
  );
  const esAdministrador = sesion.rol === "ADMINISTRADOR";

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Actividad</h1>
          <p>
            Bitácora de todos los cambios, con quién los hizo: registros, ediciones, ventas, líneas, cálculos,
            usuarios y eliminaciones. Lo eliminado queda copiado aquí.
          </p>
        </div>
        <span className="insignia">
          {total} {total === 1 ? "registro" : "registros"}
          {total > LIMITE && ` · se muestran los ${LIMITE} más recientes`}
        </span>
      </div>

      {registros.length === 0 ? (
        <div className="vacio">
          <span className="vacio-icono">
            <IconoCapas tamano={26} />
          </span>
          <strong>Todavía no hay actividad</strong>
          <p>Aquí aparecerá cada cambio que se haga en empresas y escenarios.</p>
        </div>
      ) : (
        <section className="tarjeta">
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Acción</th>
                  <th>Usuario</th>
                  <th>Detalle</th>
                  <th className="acciones">
                    <span className="sr-solo">Ir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => {
                  const accion = r.accion as AccionBitacora;
                  const autor = r.usuarioId ? usuarios.get(r.usuarioId) : undefined;
                  const enlace =
                    r.entidad === "USUARIO"
                      ? esAdministrador && usuarios.has(r.entidadId)
                        ? `/usuarios/${r.entidadId}/editar`
                        : null
                      : r.escenarioId && escenariosVivos.has(r.escenarioId)
                      ? `/escenarios/${r.escenarioId}`
                      : r.empresaId && empresasVivas.has(r.empresaId)
                        ? `/empresas/${r.empresaId}`
                        : null;
                  return (
                    <tr key={r.id}>
                      <td style={{ whiteSpace: "nowrap" }}>{formatearFecha(r.fecha)}</td>
                      <td>
                        <span className={CLASE_ACCION[accion] ?? "insignia"}>
                          {NOMBRES_ACCION[accion] ?? r.accion}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {autor ? (
                          <>
                            {autor.nombre}
                            <span className="ayuda" style={{ display: "block" }}>
                              {NOMBRES_ROL[autor.rol as Rol] ?? autor.rol}
                            </span>
                          </>
                        ) : (
                          <span className="ayuda">{r.usuarioId ? "Usuario eliminado" : "Sin registro"}</span>
                        )}
                      </td>
                      <td>{r.descripcion}</td>
                      <td className="acciones">
                        {enlace ? (
                          <Link href={enlace} className="enlace">
                            Abrir
                          </Link>
                        ) : (
                          <span className="ayuda">Eliminado</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
