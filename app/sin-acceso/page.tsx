import Link from "next/link";
import { exigirSesion } from "@/lib/auth/sesion";

export const metadata = { title: "Sin acceso" };

/**
 * Destino de exigirAccesoEmpresa y exigirAdministrador cuando el usuario no
 * tiene permiso. No muestra el nombre de la empresa pedida: así no revela
 * qué empresas existen.
 */
export default async function SinAcceso() {
  await exigirSesion();

  return (
    <section className="tarjeta vacio">
      <strong>No tiene acceso a esta página</strong>
      <p>
        Su usuario no tiene asignada esta empresa o la sección es solo para el administrador. Si la
        necesita, pídasela al administrador.
      </p>
      <Link href="/empresas" className="boton">
        Volver a Empresas
      </Link>
    </section>
  );
}
