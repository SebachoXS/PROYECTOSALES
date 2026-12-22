import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ProyecSales",
    template: "%s · ProyecSales",
  },
  description: "Presupuesto de ventas por mínimos cuadrados",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <header className="barra">
          <div className="barra-interior">
            <Link href="/empresas" className="marca">
              <span className="marca-logo" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 20h18" />
                  <path d="M5 16l5-5 4 3 6-7" />
                  <path d="M15 7h5v5" />
                </svg>
              </span>
              <span>
                ProyecSales
                <small>Presupuesto de ventas</small>
              </span>
            </Link>
            <nav className="nav-principal" aria-label="Navegación principal">
              <Link href="/empresas">Empresas</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="pie">
          ProyecSales · Presupuesto de ventas por el método de mínimos cuadrados · Grupo 2
        </footer>
      </body>
    </html>
  );
}
