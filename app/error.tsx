"use client";

/**
 * Pantalla de error general. "Reintentar" recarga la página completa: si el
 * error vino de una versión vieja de la página (p. ej. después de reiniciar
 * el servidor o de bajar cambios), así se carga la versión nueva.
 */
export default function ErrorGeneral({ error }: { error: Error; reset: () => void }) {
  console.error(error);
  return (
    <section className="tarjeta vacio">
      <strong>Ocurrió un error inesperado</strong>
      <p>
        No se pudo completar la acción. Pulse «Recargar página» e inténtelo de nuevo; si persiste, avise al
        equipo.
      </p>
      <div className="cabecera-acciones" style={{ justifyContent: "center" }}>
        <button type="button" className="boton" onClick={() => window.location.reload()}>
          Recargar página
        </button>
        {/* Carga completa (no navegación interna) para traer la versión nueva. */}
        <button
          type="button"
          className="boton boton-secundario"
          onClick={() => window.location.assign("/empresas")}
        >
          Volver a Empresas
        </button>
      </div>
    </section>
  );
}
