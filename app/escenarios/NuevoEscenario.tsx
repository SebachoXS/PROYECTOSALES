"use client";

import { useState } from "react";
import { IconoMas } from "@/app/_componentes/Iconos";
import Modal from "@/app/_componentes/Modal";
import { crearEscenario } from "./actions";
import FormularioEscenario from "./FormularioEscenario";

/** Botón "Nuevo escenario" que abre el formulario en una ventana modal. */
export default function NuevoEscenario({
  empresaId,
  claseBoton = "boton",
}: {
  empresaId: string;
  claseBoton?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={claseBoton} onClick={() => setAbierto(true)}>
        <IconoMas tamano={18} />
        Nuevo escenario
      </button>
      <Modal
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        titulo="Nuevo escenario"
        descripcion="Nombre único dentro de la empresa. El horizonte es de 1 a 12 períodos (3 por defecto)."
      >
        <FormularioEscenario
          accion={crearEscenario.bind(null, empresaId)}
          textoBoton="Crear escenario"
          alGuardar={() => setAbierto(false)}
        />
      </Modal>
    </>
  );
}
