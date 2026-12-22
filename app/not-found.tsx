import Link from "next/link";

export const metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <section className="tarjeta vacio">
      <strong>No encontramos lo que busca</strong>
      <p>La empresa, el escenario o la página no existe o fue eliminada.</p>
      <Link href="/empresas" className="boton">
        Volver a Empresas
      </Link>
    </section>
  );
}
