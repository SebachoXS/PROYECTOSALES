"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "./Avatar";
import {
  IconoCapas,
  IconoEdificio,
  IconoEtiqueta,
  IconoGrafico,
  IconoLapiz,
  IconoTabla,
  IconoTendencia,
  IconoUsuarios,
} from "./Iconos";

type EmpresaMenu = { id: string; nombre: string; escenarios: number };
type EscenarioMenu = { id: string; nombre: string; empresa: string };

/** Pasos de un escenario, en el orden en que se trabajan. "" es la ficha del escenario. */
const PASOS = [
  { ruta: "", texto: "Datos del escenario", icono: <IconoLapiz /> },
  { ruta: "historicos", texto: "Ventas históricas", icono: <IconoGrafico /> },
  { ruta: "lineas", texto: "Líneas y subcategorías", icono: <IconoEtiqueta /> },
  { ruta: "resultados", texto: "Proyección y resultados", icono: <IconoTendencia /> },
  { ruta: "resumen", texto: "Resumen", icono: <IconoTabla /> },
  { ruta: "calculos", texto: "Historial de cálculos", icono: <IconoCapas /> },
] as const;

/** Id del escenario si la ruta es /escenarios/<id>[/...]. */
function escenarioDeRuta(ruta: string): { id: string; paso: string } | null {
  const partes = ruta.split("/").filter(Boolean);
  if (partes[0] !== "escenarios" || !partes[1]) return null;
  return { id: partes[1], paso: partes[2] ?? "" };
}

/** Menú lateral: marca la sección y la empresa activas. */
export default function NavLateral({
  empresas,
  escenarios,
  total,
  esAdministrador,
}: {
  empresas: EmpresaMenu[];
  escenarios: EscenarioMenu[];
  total: number;
  esAdministrador: boolean;
}) {
  const ruta = usePathname();
  const enEmpresas = ruta === "/empresas" || ruta === "/";
  const actual = escenarioDeRuta(ruta);
  const escenario = actual ? escenarios.find((e) => e.id === actual.id) : undefined;

  return (
    <nav aria-label="Navegación principal" className="lateral-nav">
      <p className="lateral-seccion">General</p>
      <Link href="/empresas" className={enEmpresas ? "lateral-item activo" : "lateral-item"}>
        <IconoEdificio />
        <span>Empresas</span>
        <span className="lateral-contador">{total}</span>
      </Link>
      <Link href="/actividad" className={ruta === "/actividad" ? "lateral-item activo" : "lateral-item"}>
        <IconoCapas />
        <span>Actividad</span>
      </Link>
      {esAdministrador && (
        <Link
          href="/usuarios"
          className={ruta.startsWith("/usuarios") ? "lateral-item activo" : "lateral-item"}
        >
          <IconoUsuarios />
          <span>Usuarios</span>
        </Link>
      )}

      {actual && (
        <>
          <p className="lateral-seccion">Escenario actual</p>
          <div className="lateral-escenario">
            <strong title={escenario?.nombre}>{escenario?.nombre ?? "Escenario"}</strong>
            {escenario && <small title={escenario.empresa}>{escenario.empresa}</small>}
          </div>
          {PASOS.map((paso) => {
            const href = `/escenarios/${actual.id}${paso.ruta ? `/${paso.ruta}` : ""}`;
            const activo = actual.paso === paso.ruta;
            return (
              <Link
                key={paso.ruta}
                href={href}
                className={activo ? "lateral-item lateral-paso activo" : "lateral-item lateral-paso"}
                aria-current={activo ? "page" : undefined}
              >
                {paso.icono}
                <span>{paso.texto}</span>
              </Link>
            );
          })}
        </>
      )}

      {empresas.length > 0 && (
        <>
          <p className="lateral-seccion">Empresas</p>
          {empresas.map((empresa) => {
            const activa = ruta.startsWith(`/empresas/${empresa.id}`);
            return (
              <Link
                key={empresa.id}
                href={`/empresas/${empresa.id}`}
                className={activa ? "lateral-item lateral-empresa activo" : "lateral-item lateral-empresa"}
                title={empresa.nombre}
              >
                <Avatar nombre={empresa.nombre} tamano={24} />
                <span className="lateral-texto">{empresa.nombre}</span>
                <span className="lateral-contador">{empresa.escenarios}</span>
              </Link>
            );
          })}
        </>
      )}
    </nav>
  );
}
