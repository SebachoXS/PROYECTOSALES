"use client";

import { useState } from "react";
import { IconoMas } from "@/app/_componentes/Iconos";
import Modal from "@/app/_componentes/Modal";
import { crearEmpresa } from "./actions";
import FormularioEmpresa from "./FormularioEmpresa";

/** Botón "Nueva empresa" que abre el formulario en una ventana modal. */
export default function NuevaEmpresa({ claseBoton = "boton" }: { claseBoton?: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={claseBoton} onClick={() => setAbierto(true)}>
        <IconoMas tamano={18} />
        Nueva empresa
      </button>
      <Modal
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        titulo="Nueva empresa"
        descripcion="El nombre no puede repetirse. La unidad de medida aparece en todos los resultados."
      >
        <FormularioEmpresa
          accion={crearEmpresa}
          textoBoton="Registrar empresa"
          alGuardar={() => setAbierto(false)}
        />
      </Modal>
    </>
  );
}
