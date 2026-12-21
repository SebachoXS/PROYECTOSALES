import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProyecSales",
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
        <header>
          <Link href="/" className="brand">
            ProyecSales
          </Link>
          <nav aria-label="Navegación principal">
            <Link href="/empresas">Empresas</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
