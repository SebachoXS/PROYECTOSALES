"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "./Avatar";
import { IconoCapas, IconoEdificio, IconoUsuarios } from "./Iconos";

type EmpresaMenu = { id: string; nombre: string; escenarios: number };

/** Menú lateral: marca la sección y la empresa activas. */
export default function NavLateral({ empresas, total }: { empresas: EmpresaMenu[]; total: number }) {
  const ruta = usePathname();
  const enEmpresas = ruta === "/empresas" || ruta === "/";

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
      <Link
        href="/usuarios"
        className={ruta.startsWith("/usuarios") ? "lateral-item activo" : "lateral-item"}
      >
        <IconoUsuarios />
        <span>Usuarios</span>
      </Link>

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
