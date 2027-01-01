import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import { exigirAccesoEmpresa } from "@/lib/auth/sesion";
import { coeficientesEntrada } from "@/lib/calculo/coeficientes";
import { resumirEntrada } from "@/lib/calculo/resumen";
import { lineasEntrada } from "@/lib/escenarios/calcular";
import { formatearEntero } from "@/lib/formato";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { duplicarEscenario, eliminarEscenario } from "@/app/escenarios/actions";
import NuevoEscenario from "@/app/escenarios/NuevoEscenario";
import Avatar from "@/app/_componentes/Avatar";
import BotonEliminar from "@/app/_componentes/BotonEliminar";
import { IconoCapas, IconoCheck, IconoCopiar, IconoGrafico, IconoLapiz } from "@/app/_componentes/Iconos";
import Migas from "@/app/_componentes/Migas";
import MiniGrafico from "@/app/_componentes/MiniGrafico";
import { eliminarEmpresa } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirAccesoEmpresa(id);
  const empresa = await prisma.empresa.findUnique({ where: { id }, select: { nombre: true } });
  return { title: empresa?.nombre ?? "Empresa" };
}

export default async function FichaEmpresaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ eliminado?: string }>;
}) {
  const { id } = await params;
  const { eliminado } = await searchParams;
  await exigirAccesoEmpresa(id);
  const empresa = await prisma.empresa.findUnique({
    where: { id },
    include: {
      escenarios: {
        orderBy: { createdAt: "asc" },
        include: {
          ventas: { orderBy: { x: "asc" }, select: { unidades: true } },
          lineas: {
            where: { parentId: null },
            orderBy: { orden: "asc" },
            include: { hijos: { orderBy: { orden: "asc" } } },
          },
        },
      },
    },
  });
  if (!empresa) notFound();

  const escenarios = empresa.escenarios.map((e) => {
    const unidades = e.ventas.map((v) => v.unidades);
    return {
      e,
      unidades,
      resumen: resumirEntrada({
        unidades,
        horizonte: e.horizonte,
        lineas: lineasEntrada(e.lineas),
        coeficientesManuales: coeficientesEntrada(e),
      }),
    };
  });
  const listos = escenarios.filter((x) => x.resumen.listo).length;
  const periodos = escenarios.reduce((t, x) => t + x.unidades.length, 0);
  const lineas = empresa.escenarios.reduce((t, e) => t + e.lineas.length, 0);

  return (
    <>
      <section className="hero">
        <Migas items={[{ texto: "Empresas", href: "/empresas" }, { texto: empresa.nombre }]} />
        <div className="hero-fila">
          <div className="hero-identidad">
            <Avatar nombre={empresa.nombre} tamano={64} />
            <div>
              <h1>{empresa.nombre}</h1>
              <div className="etiquetas">
                <span className="insignia">Unidad: {empresa.unidadMedida}</span>
                <span className="insignia">Moneda: {empresa.moneda}</span>
              </div>
            </div>
          </div>
          <div className="cabecera-acciones">
            <Link href={`/empresas/${empresa.id}/editar`} className="boton boton-secundario">
              <IconoLapiz tamano={16} />
              Editar
            </Link>
            <NuevoEscenario empresaId={empresa.id} claseBoton="boton boton-claro" />
          </div>
        </div>
        <div className="hero-estadisticas">
          <div className="hero-estadistica">
            <span>Escenarios</span>
            <strong>{empresa.escenarios.length}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Listos para calcular</span>
            <strong>{listos}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Períodos registrados</span>
            <strong>{formatearEntero(periodos)}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Líneas de producto</span>
            <strong>{formatearEntero(lineas)}</strong>
          </div>
        </div>
      </section>

      <div className="seccion-titulo">
        <div>
          <h2>Escenarios de presupuesto</h2>
          <p>Cada escenario tiene sus propias ventas históricas, líneas de producto y horizonte.</p>
        </div>
      </div>

      {escenarios.length === 0 ? (
        <div className="vacio">
          <span className="vacio-icono">
            <IconoCapas tamano={26} />
          </span>
          <strong>Esta empresa todavía no tiene escenarios</strong>
          <p>Cree un escenario, cargue al menos 5 períodos de ventas y sus líneas de producto para calcular.</p>
          <NuevoEscenario empresaId={empresa.id} />
        </div>
      ) : (
        <div className="tarjetas-escenario">
          {escenarios.map(({ e, unidades, resumen }) => (
            <article key={e.id} className="tarjeta-escenario">
              <div className="tarjeta-escenario-cabecera">
                <div>
                  <h3>
                    <Link href={`/escenarios/${e.id}`}>{e.nombre}</Link>
                  </h3>
                  <p>
                    {NOMBRES_TIPO_PERIODO[e.tipoPeriodo as TipoPeriodo] ?? e.tipoPeriodo} · horizonte {e.horizonte}
                    {e.tipoCoeficientes === "MANUALES" && " · coeficientes manuales"}
                  </p>
                </div>
                {resumen.listo ? (
                  <span className="insignia insignia-ok">
                    <IconoCheck tamano={13} /> Listo
                  </span>
                ) : (
                  <span className="insignia insignia-aviso">! Pendiente</span>
                )}
              </div>

              <MiniGrafico historicos={unidades} proyectados={resumen.listo ? resumen.proyectados : []} />

              {resumen.listo ? (
                <div className="tarjeta-escenario-ecuacion">{resumen.ecuacion}</div>
              ) : (
                <div className="tarjeta-escenario-bloqueo">
                  {resumen.motivos.map((motivo) => (
                    <p key={motivo}>{motivo}</p>
                  ))}
                </div>
              )}

              <div className="tarjeta-escenario-datos">
                <div>
                  <span>Períodos</span>
                  <strong>{unidades.length}</strong>
                </div>
                <div>
                  <span>Líneas</span>
                  <strong>{e.lineas.length}</strong>
                </div>
                <div>
                  <span>Total proyectado</span>
                  <strong>
                    {resumen.listo ? `${formatearEntero(resumen.total)} ${empresa.unidadMedida}` : "—"}
                  </strong>
                </div>
              </div>

              <div className="tarjeta-escenario-pie">
                <Link href={`/escenarios/${e.id}/resultados`} className="enlace">
                  <IconoGrafico tamano={15} />
                  Resultados
                </Link>
                <form action={duplicarEscenario.bind(null, e.id)}>
                  <button type="submit" className="enlace">
                    <IconoCopiar tamano={15} />
                    Duplicar
                  </button>
                </form>
                <BotonEliminar
                  variante="enlace"
                  accion={eliminarEscenario.bind(null, e.id)}
                  titulo={`Eliminar el escenario «${e.nombre}»`}
                  mensaje={`Se eliminará el escenario «${e.nombre}» de ${empresa.nombre} con:`}
                  detalles={[
                    `${unidades.length} ${unidades.length === 1 ? "período" : "períodos"} de ventas históricas`,
                    `${e.lineas.length} ${e.lineas.length === 1 ? "línea" : "líneas"} de producto`,
                  ]}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="zona-peligro" style={{ marginTop: "2rem" }}>
        <div>
          <h3>Eliminar empresa</h3>
          <p>Borra la empresa con todos sus escenarios, ventas históricas y líneas. No se puede deshacer.</p>
        </div>
        <BotonEliminar
          accion={eliminarEmpresa.bind(null, empresa.id)}
          titulo={`Eliminar «${empresa.nombre}»`}
          mensaje={`Se eliminará la empresa «${empresa.nombre}» con todos sus datos:`}
          detalles={[
            `${empresa.escenarios.length} ${empresa.escenarios.length === 1 ? "escenario" : "escenarios"}`,
            `${periodos} ${periodos === 1 ? "período" : "períodos"} de ventas históricas`,
            `${lineas} ${lineas === 1 ? "línea" : "líneas"} de producto`,
          ]}
          textoConfirmacion={empresa.escenarios.length > 0 ? empresa.nombre : undefined}
          textoBoton="Eliminar empresa"
        />
      </div>

      {eliminado && (
        <div className="aviso-flotante" role="status">
          <IconoCheck /> Escenario eliminado
        </div>
      )}
    </>
  );
}
