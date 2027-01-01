import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { coeficientesEntrada } from "@/lib/calculo/coeficientes";
import { resumirEntrada } from "@/lib/calculo/resumen";
import { lineasEntrada } from "@/lib/escenarios/calcular";
import { formatearEntero } from "@/lib/formato";
import { exigirSesion } from "@/lib/auth/sesion";
import { filtroEmpresas } from "@/lib/auth/acceso";
import Avatar from "@/app/_componentes/Avatar";
import BotonEliminar from "@/app/_componentes/BotonEliminar";
import { IconoCheck, IconoEdificio, IconoLapiz } from "@/app/_componentes/Iconos";
import MiniGrafico from "@/app/_componentes/MiniGrafico";
import { eliminarEmpresa } from "./actions";
import NuevaEmpresa from "./NuevaEmpresa";

export const dynamic = "force-dynamic";
export const metadata = { title: "Empresas" };

export default async function EmpresasPage({
  searchParams,
}: {
  searchParams: Promise<{ eliminada?: string }>;
}) {
  const { eliminada } = await searchParams;
  const usuario = await exigirSesion();
  const empresas = await prisma.empresa.findMany({
    where: filtroEmpresas(usuario),
    orderBy: { nombre: "asc" },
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

  // Resumen de cada empresa: escenarios listos y el primero que se puede graficar.
  const tarjetas = empresas.map((empresa) => {
    const resumenes = empresa.escenarios.map((e) => ({
      escenario: e,
      unidades: e.ventas.map((v) => v.unidades),
      resumen: resumirEntrada({
        unidades: e.ventas.map((v) => v.unidades),
        horizonte: e.horizonte,
        lineas: lineasEntrada(e.lineas),
        coeficientesManuales: coeficientesEntrada(e),
      }),
    }));
    const destacado = resumenes.find((r) => r.resumen.listo) ?? resumenes.find((r) => r.unidades.length > 1);
    return {
      empresa,
      listos: resumenes.filter((r) => r.resumen.listo).length,
      periodos: resumenes.reduce((t, r) => t + r.unidades.length, 0),
      grafico: destacado
        ? {
            historicos: destacado.unidades,
            proyectados: destacado.resumen.listo ? destacado.resumen.proyectados : [],
          }
        : null,
    };
  });

  const totalEscenarios = tarjetas.reduce((t, c) => t + c.empresa.escenarios.length, 0);
  const totalListos = tarjetas.reduce((t, c) => t + c.listos, 0);
  const totalPeriodos = tarjetas.reduce((t, c) => t + c.periodos, 0);

  return (
    <>
      <section className="hero">
        <div className="hero-fila">
          <div>
            <p className="hero-antetitulo">Panel principal</p>
            <h1>Empresas</h1>
            <p className="hero-texto">
              Registre cada empresa con su unidad de medida, prepare sus escenarios y obtenga la recta de
              mínimos cuadrados con la proyección de ventas.
            </p>
          </div>
          <NuevaEmpresa claseBoton="boton boton-claro" />
        </div>
        <div className="hero-estadisticas">
          <div className="hero-estadistica">
            <span>Empresas</span>
            <strong>{formatearEntero(empresas.length)}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Escenarios</span>
            <strong>{formatearEntero(totalEscenarios)}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Listos para calcular</span>
            <strong>{formatearEntero(totalListos)}</strong>
          </div>
          <div className="hero-estadistica">
            <span>Períodos registrados</span>
            <strong>{formatearEntero(totalPeriodos)}</strong>
          </div>
        </div>
      </section>

      {empresas.length === 0 ? (
        <div className="vacio">
          <span className="vacio-icono">
            <IconoEdificio tamano={26} />
          </span>
          <strong>Todavía no hay empresas registradas</strong>
          <p>Empiece registrando la primera empresa con su unidad de medida (por ejemplo, «pares»).</p>
          <NuevaEmpresa />
        </div>
      ) : (
        <>
          <div className="seccion-titulo">
            <div>
              <h2>Empresas registradas</h2>
              <p>Abra una empresa para ver y crear sus escenarios de presupuesto.</p>
            </div>
          </div>

          <div className="tarjetas-empresa">
            {tarjetas.map(({ empresa, listos, grafico }) => {
              const n = empresa.escenarios.length;
              const periodosVentas = empresa.escenarios.reduce((t, e) => t + e.ventas.length, 0);
              const lineas = empresa.escenarios.reduce((t, e) => t + e.lineas.length, 0);
              return (
                <article key={empresa.id} className="tarjeta-empresa">
                  <div className="tarjeta-empresa-cabecera">
                    <Avatar nombre={empresa.nombre} />
                    <div>
                      <h3>
                        <Link href={`/empresas/${empresa.id}`}>{empresa.nombre}</Link>
                      </h3>
                      <p>
                        {n} {n === 1 ? "escenario" : "escenarios"}
                        {n > 0 && ` · ${listos} ${listos === 1 ? "listo" : "listos"}`}
                      </p>
                    </div>
                  </div>

                  {grafico ? (
                    <MiniGrafico historicos={grafico.historicos} proyectados={grafico.proyectados} />
                  ) : (
                    <MiniGrafico historicos={[]} />
                  )}

                  <div className="tarjeta-empresa-datos">
                    <div>
                      <span>Unidad</span>
                      <strong>{empresa.unidadMedida}</strong>
                    </div>
                    <div>
                      <span>Moneda</span>
                      <strong>{empresa.moneda}</strong>
                    </div>
                    <div>
                      <span>Escenarios</span>
                      <strong>{n}</strong>
                    </div>
                  </div>

                  <div className="tarjeta-empresa-pie">
                    {listos > 0 ? (
                      <span className="insignia insignia-ok">
                        <IconoCheck tamano={13} /> {listos} para calcular
                      </span>
                    ) : (
                      <span className="insignia">{n === 0 ? "Sin escenarios" : "Datos pendientes"}</span>
                    )}
                    <span>
                      <Link href={`/empresas/${empresa.id}/editar`} className="enlace">
                        <IconoLapiz tamano={15} />
                        Editar
                      </Link>
                      <BotonEliminar
                        variante="enlace"
                        accion={eliminarEmpresa.bind(null, empresa.id)}
                        titulo={`Eliminar «${empresa.nombre}»`}
                        mensaje={`Se eliminará la empresa «${empresa.nombre}» con todos sus datos:`}
                        detalles={[
                          `${n} ${n === 1 ? "escenario" : "escenarios"}`,
                          `${periodosVentas} ${periodosVentas === 1 ? "período" : "períodos"} de ventas históricas`,
                          `${lineas} ${lineas === 1 ? "línea" : "líneas"} de producto`,
                        ]}
                        textoConfirmacion={n > 0 ? empresa.nombre : undefined}
                      />
                    </span>
                  </div>
                </article>
              );
            })}

            <div className="tarjeta-nueva">
              <span className="vacio-icono">
                <IconoEdificio tamano={24} />
              </span>
              <strong>Agregar otra empresa</strong>
              <span>Cada empresa tiene sus propios escenarios.</span>
              <NuevaEmpresa claseBoton="boton boton-secundario" />
            </div>
          </div>
        </>
      )}

      {eliminada && (
        <div className="aviso-flotante" role="status">
          <IconoCheck /> Empresa eliminada
        </div>
      )}
    </>
  );
}
