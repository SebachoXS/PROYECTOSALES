"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { IconoAlerta, IconoPapelera } from "./Iconos";
import Modal from "./Modal";

type Props = {
  /** Server Action ya enlazada con el id (p. ej. eliminarEmpresa.bind(null, id)). */
  accion: () => Promise<void>;
  titulo: string;
  mensaje: string;
  /** Lo que se borrará junto con el registro. */
  detalles?: string[];
  /** Si se indica, el usuario debe escribirlo para confirmar. */
  textoConfirmacion?: string;
  textoBoton?: string;
  variante?: "boton" | "enlace";
};

function BotonConfirmar({ habilitado }: { habilitado: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="boton boton-peligro" disabled={!habilitado || pending}>
      <IconoPapelera tamano={16} />
      {pending ? "Eliminando…" : "Eliminar definitivamente"}
    </button>
  );
}

export default function BotonEliminar({
  accion,
  titulo,
  mensaje,
  detalles = [],
  textoConfirmacion,
  textoBoton = "Eliminar",
  variante = "boton",
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const [escrito, setEscrito] = useState("");
  const confirmado = !textoConfirmacion || escrito.trim() === textoConfirmacion.trim();

  return (
    <>
      <button
        type="button"
        className={variante === "enlace" ? "enlace enlace-peligro" : "boton boton-peligro-suave"}
        onClick={() => {
          setEscrito("");
          setAbierto(true);
        }}
      >
        <IconoPapelera tamano={16} />
        {textoBoton}
      </button>

      <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo={titulo} peligro>
        <div className="confirmacion">
          <span className="confirmacion-icono">
            <IconoAlerta tamano={22} />
          </span>
          <div>
            <p>{mensaje}</p>
            {detalles.length > 0 && (
              <ul>
                {detalles.map((detalle) => (
                  <li key={detalle}>{detalle}</li>
                ))}
              </ul>
            )}
            <p className="confirmacion-nota">Esta acción no se puede deshacer.</p>
          </div>
        </div>

        <form action={accion} className="formulario">
          {textoConfirmacion && (
            <div className="campo">
              <label htmlFor="confirmar-texto">
                Escriba <strong>{textoConfirmacion}</strong> para confirmar
              </label>
              <input
                id="confirmar-texto"
                value={escrito}
                onChange={(e) => setEscrito(e.target.value)}
                autoComplete="off"
                autoFocus
              />
            </div>
          )}
          <div className="modal-acciones">
            <button type="button" className="boton boton-secundario" onClick={() => setAbierto(false)}>
              Cancelar
            </button>
            <BotonConfirmar habilitado={confirmado} />
          </div>
        </form>
      </Modal>
    </>
  );
}
