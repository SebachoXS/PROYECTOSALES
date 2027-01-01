import Decimal from "decimal.js";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAccesoEscenario } from "@/lib/auth/sesion";
import { validarSubcategorias } from "@/lib/calculo";
import { lineasEntrada } from "@/lib/escenarios/calcular";
import { prisma } from "@/lib/prisma";
import type { TipoPeriodo } from "@/lib/constantes";
import { formatearDecimal } from "@/lib/formato";
import { NOMBRES_TIPO_PERIODO } from "@/lib/validaciones/escenario";
import { MINIMO_PERIODOS, validarParaCalculo } from "@/lib/validaciones/historicos";
import { validarParticipacion } from "@/lib/validaciones/lineas";
import BotonEliminar from "@/app/_componentes/BotonEliminar";
import {
  IconoCopiar,
  IconoEtiqueta,
  IconoGrafico,
  IconoTabla,
  IconoTendencia,
} from "@/app/_componentes/Iconos";
import Migas from "@/app/_componentes/Migas";
import { duplicarEscenario, editarEscenario, eliminarEscenario } from "../actions";
import InsigniaCoeficientes from "./InsigniaCoeficientes";
import FormularioEscenario from "../FormularioEscenario";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const escenario = await prisma.escenario.findUnique({ where: { id }, select: { nombre: true } });
  return { title: escenario ? `Escenario ${escenario.nombre}` : "Escenario" };
}

export default async function FichaEscenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await exigirAccesoEscenario(id);
  const escenario = await prisma.escenario.findUnique({
    where: { id },
    include: {
      empresa: true,
      _count: { select: { calculos: true } },
      ventas: { select: { unidades: true } },
      lineas: {
        where: { parentId: null },
        include: { hijos: true },
      },
    },
  });
  if (!escenario) notFound();

  const { empresa } = escenario;
  const n = escenario.ventas.length;
  const participaciones = escenario.lineas.map((l) => ({ participacion: l.participacion.toString() }));
  const suma = participaciones.reduce((t, l) => t.plus(l.participacion), new Decimal(0));

  const historicosListos = validarParaCalculo(escenario.ventas.map((v) => v.unidades)).length === 0;
  const subcategoriasListas = validarSubcategorias(lineasEntrada(escenario.lineas)).length === 0;
  const lineasListas = validarParticipacion(participaciones).length === 0 && subcategoriasListas;
  const listo = historicosListos && lineasListas;
  const tipo = NOMBRES_TIPO_PERIODO[escenario.tipoPeriodo as TipoPeriodo] ?? escenario.tipoPeriodo;

  return (
    <>
      <section className="hero">
        <Migas
          items={[
            { texto: "Empresas", href: "/empresas" },
            { texto: empresa.nombre, href: `/empresas/${empresa.id}` },
            { texto: escenario.nombre },
          ]}
        />
        <div className="hero-fila">
          <div>
            <p className="hero-antetitulo">Escenario de presupuesto</p>
            <h1>{escenario.nombre}</h1>
            <div className="etiquetas">
              <span className="insignia">{tipo}</span>
              <span className="insignia">Horizonte: {escenario.horizonte} períodos</span>
              <span className="insignia">Unidad: {empresa.unidadMedida}</span>
              <InsigniaCoeficientes tipo={escenario.tipoCoeficientes} />
            </div>
          </div>
          <div className="cabecera-acciones">
            <form action={duplicarEscenario.bind(null, escenario.id)}>
              <button type="submit" className="boton boton-secundario">
                <IconoCopiar tamano={16} />
                Duplicar
              </button>
            </form>
            <Link href={`/escenarios/${escenario.id}/calculos`} className="boton boton-secundario">
              <IconoTendencia tamano={16} />
              Historial ({escenario._count.calculos})
            </Link>
            <Link href={`/escenarios/${escenario.id}/resumen`} className="boton boton-secundario">
              <IconoTabla tamano={16} />
              Resumen
            </Link>
            <Link href={`/escenarios/${escenario.id}/resultados`} className="boton boton-claro">
              <IconoGrafico tamano={16} />
              Calcular
            </Link>
          </div>
        </div>
      </section>

      <ol className="pasos" aria-label="Pasos para calcular">
        <li>
          <Link href={`/escenarios/${escenario.id}/historicos`} className="paso">
            <span className="paso-arriba">
              <span className="paso-numero">
                <IconoTabla tamano={20} />
              </span>
              <EstadoPaso listo={historicosListos} />
            </span>
            <span className="paso-titulo">Ventas históricas</span>
            <span className="paso-detalle">
              {n} {n === 1 ? "período registrado" : "períodos registrados"} · mínimo {MINIMO_PERIODOS}
            </span>
          </Link>
        </li>
        <li>
          <Link href={`/escenarios/${escenario.id}/lineas`} className="paso">
            <span className="paso-arriba">
              <span className="paso-numero">
                <IconoEtiqueta tamano={20} />
              </span>
              <EstadoPaso listo={lineasListas} />
            </span>
            <span className="paso-titulo">Líneas de producto</span>
            <span className="paso-detalle">
              {escenario.lineas.length} {escenario.lineas.length === 1 ? "línea" : "líneas"} · participación{" "}
              {formatearDecimal(suma, 2, { sinCerosSobrantes: true })} % de 100 %
              {!subcategoriasListas && " · subcategorías sin completar"}
            </span>
          </Link>
        </li>
        <li>
          <Link href={`/escenarios/${escenario.id}/resultados`} className="paso">
            <span className="paso-arriba">
              <span className="paso-numero">
                <IconoTendencia tamano={20} />
              </span>
              {listo ? (
                <span className="insignia insignia-ok">✓ Listo para calcular</span>
              ) : (
                <span className="insignia insignia-aviso">! Bloqueado</span>
              )}
            </span>
            <span className="paso-titulo">Resultados y proyección</span>
            <span className="paso-detalle">
              Ecuación Y = a + bX y proyección de {escenario.horizonte} períodos.
            </span>
          </Link>
        </li>
      </ol>

      <section className="tarjeta" id="editar" style={{ maxWidth: "40rem" }}>
        <div className="tarjeta-cabecera">
          <div>
            <h2>Datos del escenario</h2>
            <p>El tipo de período no se puede cambiar cuando ya hay ventas históricas.</p>
          </div>
        </div>
        <FormularioEscenario
          accion={editarEscenario.bind(null, escenario.id)}
          valoresIniciales={{
            nombre: escenario.nombre,
            tipoPeriodo: escenario.tipoPeriodo,
            horizonte: String(escenario.horizonte),
            tipoCoeficientes: escenario.tipoCoeficientes,
            aManual: escenario.aManual?.toString().replace(".", ",") ?? "",
            bManual: escenario.bManual?.toString().replace(".", ",") ?? "",
          }}
          bloquearTipoPeriodo={n > 0}
          textoBoton="Guardar cambios"
        />
      </section>

      <div className="zona-peligro">
        <div>
          <h3>Eliminar escenario</h3>
          <p>Borra el escenario con sus ventas históricas y líneas de producto. No se puede deshacer.</p>
        </div>
        <BotonEliminar
          accion={eliminarEscenario.bind(null, escenario.id)}
          titulo={`Eliminar el escenario «${escenario.nombre}»`}
          mensaje={`Se eliminará el escenario «${escenario.nombre}» de ${empresa.nombre} con:`}
          detalles={[
            `${n} ${n === 1 ? "período" : "períodos"} de ventas históricas`,
            `${escenario.lineas.length} ${escenario.lineas.length === 1 ? "línea" : "líneas"} de producto`,
          ]}
          textoBoton="Eliminar escenario"
        />
      </div>
    </>
  );
}

function EstadoPaso({ listo }: { listo: boolean }) {
  return listo ? (
    <span className="insignia insignia-ok">✓ Completo</span>
  ) : (
    <span className="insignia insignia-aviso">! Pendiente</span>
  );
}
