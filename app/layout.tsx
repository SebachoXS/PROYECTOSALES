import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { exigirSesion } from "@/lib/auth/sesion";
import { filtroEmpresas } from "@/lib/auth/acceso";
import { cerrarSesion } from "@/app/login/actions";
import { IconoLogo } from "./_componentes/Iconos";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ruta = (await headers()).get("x-ruta") ?? "";
  const sesion = ruta.startsWith("/login") ? null : await exigirSesion();
  const empresas = await prisma.empresa.findMany({
    where: sesion ? filtroEmpresas(sesion) : {},
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true, _count: { select: { escenarios: true } } },
  });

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
              total={empresas.length}
              empresas={empresas.slice(0, 12).map((e) => ({
                id: e.id,
                nombre: e.nombre,
                escenarios: e._count.escenarios,
              }))}
            />

            <div className="lateral-pie">
              <p>
                <strong>Método:</strong> mínimos cuadrados
              </p>
              <p>Y = a + bX · redondeo HALF_UP</p>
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
              <Link href="/empresas">Empresas</Link>
              <Link href="/usuarios">Usuarios</Link>
            </header>
            {sesion && (
              <div className="barra-usuario">
                <span>{sesion.nombre}</span>
                <form action={cerrarSesion}>
                  <button type="submit" className="enlace">Cerrar sesión</button>
                </form>
              </div>
            )}
            <main>{children}</main>
            <footer className="pie">ProyecSales · Presupuesto de ventas por mínimos cuadrados · Grupo 2</footer>
          </div>
        </div>
      </body>
    </html>
  );
}
