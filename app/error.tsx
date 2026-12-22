"use client";

import Link from "next/link";

export default function ErrorGeneral({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="tarjeta vacio">
      <strong>Ocurrió un error inesperado</strong>
      <p>No se pudo cargar esta pantalla. Intente de nuevo; si persiste, avise al equipo.</p>
      <div className="cabecera-acciones" style={{ justifyContent: "center" }}>
        <button type="button" className="boton" onClick={reset}>
          Reintentar
        </button>
        <Link href="/empresas" className="boton boton-secundario">
          Volver a Empresas
        </Link>
      </div>
    </section>
  );
}
