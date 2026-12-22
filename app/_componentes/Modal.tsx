"use client";

import { useEffect, useRef } from "react";
import { IconoCerrar } from "./Iconos";

type Props = {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  descripcion?: string;
  peligro?: boolean;
  children: React.ReactNode;
};

/** Ventana modal accesible basada en <dialog> (Esc y clic fuera la cierran). */
export default function Modal({ abierto, alCerrar, titulo, descripcion, peligro, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={dialogo}
      className={peligro ? "modal modal-peligro" : "modal"}
      onClose={alCerrar}
      onClick={(e) => {
        if (e.target === dialogo.current) alCerrar();
      }}
      aria-labelledby="modal-titulo"
    >
      <div className="modal-contenido">
        <div className="modal-cabecera">
          <div>
            <h2 id="modal-titulo">{titulo}</h2>
            {descripcion && <p>{descripcion}</p>}
          </div>
          <button type="button" className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
            <IconoCerrar />
          </button>
        </div>
        {abierto && children}
      </div>
    </dialog>
  );
}
