"use client";

import { useActionState, useEffect, useState } from "react";
import { UNIDADES_MEDIDA } from "@/lib/constantes";
import type { EstadoFormularioEmpresa } from "./actions";

/** Valor de la opción "Otra…" de la lista de unidades. */
const OTRA = "__otra__";

/** Opción de la lista que corresponde a una unidad guardada. */
function opcionDe(unidad: string): string {
  if (unidad.trim() === "") return "";
  const enLista = UNIDADES_MEDIDA.find((u) => u === unidad.trim().toLowerCase());
  return enLista ?? OTRA;
}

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
  const [opcionUnidad, setOpcionUnidad] = useState(() => opcionDe(valores.unidadMedida));
  const esOtra = opcionUnidad === OTRA;
  const describeUnidad = errores.unidadMedida ? "error-unidad" : undefined;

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
        {/* Se envía la opción elegida; con "Otra…" se envía lo escrito. */}
        <select
          id="unidadMedida"
          name={esOtra ? undefined : "unidadMedida"}
          value={opcionUnidad}
          onChange={(e) => setOpcionUnidad(e.target.value)}
          aria-invalid={Boolean(errores.unidadMedida) && !esOtra}
          aria-describedby={esOtra ? undefined : describeUnidad}
        >
          <option value="" disabled>
            Seleccione una unidad…
          </option>
          {UNIDADES_MEDIDA.map((unidad) => (
            <option key={unidad} value={unidad}>
              {unidad}
            </option>
          ))}
          <option value={OTRA}>Otra…</option>
        </select>
        {esOtra && (
          <>
            <label htmlFor="unidadMedidaOtra" className="sr-solo">
              Escriba la unidad de medida
            </label>
            <input
              id="unidadMedidaOtra"
              name="unidadMedida"
              placeholder="Escriba la unidad, p. ej. botellas"
              defaultValue={opcionDe(valores.unidadMedida) === OTRA ? valores.unidadMedida : ""}
              maxLength={30}
              autoFocus
              aria-invalid={Boolean(errores.unidadMedida)}
              aria-describedby={describeUnidad}
            />
          </>
        )}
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
