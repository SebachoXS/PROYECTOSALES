import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { exigirSesion } from "@/lib/auth/sesion";
import { filtroEmpresas } from "@/lib/auth/acceso";
import { cerrarSesion } from "@/app/login/actions";
import Avatar from "./_componentes/Avatar";
import { IconoLogo, IconoSalir } from "./_componentes/Iconos";
import NavLateral from "./_componentes/NavLateral";
import "./globals.css";

// Fuente incluida en el repositorio (licencia OFL): no depende de internet.
const fuente = localFont({
  src: "./fuentes/PlusJakartaSans-Variable.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--fuente-marca",
});

export const metadata: Metadata = {
  title: {
    default: "ProyecSales",
    template: "%s · ProyecSales",
  },
  description: "Presupuesto de ventas por mínimos cuadrados",
};

export const dynamic = "force-dynamic";

const NOMBRES_ROL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  ANALISTA: "Analista",
  GERENTE: "Gerente",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ruta = (await headers()).get("x-ruta") ?? "";

  // El login va a pantalla completa: sin menú y sin consultar la base. Antes,
  // sin sesión, el filtro quedaba vacío y el menú listaba todas las empresas.
  if (ruta.startsWith("/login")) {
    return (
      <html lang="es" className={fuente.variable}>
        <body className="cuerpo-acceso">{children}</body>
      </html>
    );
  }

  const sesion = await exigirSesion();
  const empresas = await prisma.empresa.findMany({
    where: filtroEmpresas(sesion),
    orderBy: { nombre: "asc" },
    select: {
      id: true,
      nombre: true,
      _count: { select: { escenarios: true } },
      escenarios: { select: { id: true, nombre: true } },
    },
  });
  // Solo escenarios de empresas a las que el usuario tiene acceso (filtroEmpresas).
  const escenarios = empresas.flatMap((e) =>
    e.escenarios.map((escenario) => ({ id: escenario.id, nombre: escenario.nombre, empresa: e.nombre })),
  );
  const esAdministrador = sesion.rol === "ADMINISTRADOR";

  return (
    <html lang="es" className={fuente.variable}>
      <body>
        <div className="app">
          <aside className="lateral">
            <Link href="/empresas" className="lateral-marca">
              <span className="marca-logo" aria-hidden="true">
                <IconoLogo tamano={20} />
              </span>
              <span>
                ProyecSales
                <small>Presupuesto de ventas</small>
              </span>
            </Link>

            <NavLateral
              esAdministrador={esAdministrador}
              escenarios={escenarios}
              total={empresas.length}
              empresas={empresas.slice(0, 12).map((e) => ({
                id: e.id,
                nombre: e.nombre,
                escenarios: e._count.escenarios,
              }))}
            />

            <div className="lateral-pie">
              <p className="lateral-metodo">
                <span>Método</span> Mínimos cuadrados · <b>Y = a + bX</b>
              </p>
              <div className="lateral-usuario">
                <Avatar nombre={sesion.nombre} tamano={34} />
                <span className="lateral-usuario-datos">
                  <strong>{sesion.nombre}</strong>
                  <small>{NOMBRES_ROL[sesion.rol]}</small>
                </span>
                <form action={cerrarSesion}>
                  <button type="submit" className="lateral-salir" title="Cerrar sesión" aria-label="Cerrar sesión">
                    <IconoSalir tamano={17} />
                  </button>
                </form>
              </div>
            </div>
          </aside>

          <div className="contenido">
            <header className="barra-movil">
              <Link href="/empresas" className="lateral-marca">
                <span className="marca-logo" aria-hidden="true">
                  <IconoLogo tamano={20} />
                </span>
                ProyecSales
              </Link>
              <nav className="barra-movil-enlaces">
                <Link href="/empresas">Empresas</Link>
                {esAdministrador && <Link href="/usuarios">Usuarios</Link>}
                <form action={cerrarSesion}>
                  <button type="submit" className="lateral-salir" title="Cerrar sesión" aria-label="Cerrar sesión">
                    <IconoSalir tamano={17} />
                  </button>
                </form>
              </nav>
            </header>
            <main>{children}</main>
            <footer className="pie">ProyecSales · Presupuesto de ventas por mínimos cuadrados · Grupo 2</footer>
          </div>
        </div>
      </body>
    </html>
  );
}
