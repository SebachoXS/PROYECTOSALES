"use client";

import { useActionState, useEffect } from "react";
import type { EstadoFormularioEmpresa } from "./actions";

type Props = {
  accion: (
    estado: EstadoFormularioEmpresa,
    formData: FormData,
  ) => Promise<EstadoFormularioEmpresa>;
  valoresIniciales?: { nombre: string; unidadMedida: string };
  textoBoton: string;
  /** Se llama cuando el guardado termina bien (p. ej. para cerrar un modal). */
  alGuardar?: () => void;
};

const estadoInicial: EstadoFormularioEmpresa = { ok: false, errores: {} };

export default function FormularioEmpresa({ accion, valoresIniciales, textoBoton, alGuardar }: Props) {
  const [estado, ejecutar, enviando] = useActionState(accion, estadoInicial);
  const valores = estado.valores ?? valoresIniciales ?? { nombre: "", unidadMedida: "" };
  const { errores } = estado;

  useEffect(() => {
    if (estado.ok) alGuardar?.();
  }, [estado, alGuardar]);

  return (
    <form action={ejecutar} className="formulario" noValidate>
      {errores.general && <p className="error-general">{errores.general}</p>}
      {estado.ok && estado.mensaje && <p className="exito">{estado.mensaje}</p>}

      <div className="campo">
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          name="nombre"
          defaultValue={valores.nombre}
          maxLength={100}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? "error-nombre" : undefined}
        />
        {errores.nombre && (
          <span id="error-nombre" className="error">
            {errores.nombre}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="unidadMedida">Unidad de medida</label>
        <input
          id="unidadMedida"
          name="unidadMedida"
          placeholder="p. ej. pares"
          defaultValue={valores.unidadMedida}
          maxLength={30}
          aria-invalid={Boolean(errores.unidadMedida)}
          aria-describedby={errores.unidadMedida ? "error-unidad" : undefined}
        />
        {errores.unidadMedida && (
          <span id="error-unidad" className="error">
            {errores.unidadMedida}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="moneda">Moneda</label>
        <input id="moneda" value="USD" readOnly disabled />
      </div>

      <button type="submit" disabled={enviando}>
        {enviando ? "Guardando…" : textoBoton}
      </button>
    </form>
  );
}
