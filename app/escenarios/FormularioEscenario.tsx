"use client";

import { useActionState, useEffect } from "react";
import { TIPOS_PERIODO } from "@/lib/constantes";
import { HORIZONTE_POR_DEFECTO, NOMBRES_TIPO_PERIODO, type EntradaEscenario } from "@/lib/validaciones/escenario";
import type { EstadoFormularioEscenario } from "./actions";
import estilos from "./FormularioEscenario.module.css";

type Props = {
  accion: (
    estado: EstadoFormularioEscenario,
    formData: FormData,
  ) => Promise<EstadoFormularioEscenario>;
  valoresIniciales?: EntradaEscenario;
  textoBoton: string;
  /** Se llama cuando el guardado termina bien (p. ej. para cerrar un modal). */
  alGuardar?: () => void;
  /** El tipo de período no se puede cambiar si el escenario ya tiene históricos. */
  bloquearTipoPeriodo?: boolean;
};

const estadoInicial: EstadoFormularioEscenario = { ok: false, errores: {} };

export default function FormularioEscenario({
  accion,
  valoresIniciales,
  textoBoton,
  alGuardar,
  bloquearTipoPeriodo = false,
}: Props) {
  const [estado, ejecutar, enviando] = useActionState(accion, estadoInicial);
  const valores: EntradaEscenario = estado.valores ??
    valoresIniciales ?? { nombre: "", tipoPeriodo: "MENSUAL", horizonte: String(HORIZONTE_POR_DEFECTO) };
  const { errores } = estado;

  useEffect(() => {
    if (estado.ok) alGuardar?.();
  }, [estado, alGuardar]);

  return (
    // key: al cambiar los valores (p. ej. tras guardar) se vuelven a cargar en el formulario.
    <form key={JSON.stringify(valores)} action={ejecutar} className="formulario" noValidate>
      {errores.general && <p className="error-general">{errores.general}</p>}
      {estado.ok && estado.mensaje && <p className="exito">{estado.mensaje}</p>}

      <div className="campo">
        <label htmlFor="nombre-escenario">Nombre</label>
        <input
          id="nombre-escenario"
          name="nombre"
          defaultValue={valores.nombre}
          maxLength={100}
          aria-invalid={Boolean(errores.nombre)}
        />
        {errores.nombre && <span className="error">{errores.nombre}</span>}
      </div>

      <div className="campo">
        <label htmlFor="tipoPeriodo">Tipo de período</label>
        <select
          id="tipoPeriodo"
          name="tipoPeriodo"
          defaultValue={valores.tipoPeriodo}
          disabled={bloquearTipoPeriodo}
          aria-invalid={Boolean(errores.tipoPeriodo)}
        >
          {TIPOS_PERIODO.map((tipo) => (
            <option key={tipo} value={tipo}>
              {NOMBRES_TIPO_PERIODO[tipo]}
            </option>
          ))}
        </select>
        {/* Un select deshabilitado no se envía: se manda el valor actual oculto. */}
        {bloquearTipoPeriodo && <input type="hidden" name="tipoPeriodo" value={valores.tipoPeriodo} />}
        {bloquearTipoPeriodo && (
          <span className="ayuda">No se puede cambiar porque el escenario ya tiene ventas históricas.</span>
        )}
        {errores.tipoPeriodo && <span className="error">{errores.tipoPeriodo}</span>}
      </div>

      <div className="campo">
        <label htmlFor="horizonte">Horizonte (períodos a proyectar, 1 a 12)</label>
        <input
          id="horizonte"
          name="horizonte"
          type="number"
          min={1}
          max={12}
          step={1}
          defaultValue={valores.horizonte}
          aria-invalid={Boolean(errores.horizonte)}
        />
        {errores.horizonte && <span className="error">{errores.horizonte}</span>}
      </div>

      <fieldset className={estilos.coeficientes}>
        <legend>Coeficientes de la ecuación Y = a + bX</legend>
        <label className={estilos.opcion}>
          <input
            type="radio"
            name="tipoCoeficientes"
            value="CALCULADOS"
            defaultChecked={valores.tipoCoeficientes !== "MANUALES"}
          />
          Coeficientes calculados
        </label>
        <label className={estilos.opcion}>
          <input
            type="radio"
            name="tipoCoeficientes"
            value="MANUALES"
            defaultChecked={valores.tipoCoeficientes === "MANUALES"}
          />
          Ingresar a y b
        </label>
        {errores.tipoCoeficientes && <span className="error">{errores.tipoCoeficientes}</span>}
        <div className={estilos.manuales}>
          {(["a", "b"] as const).map((letra) => {
            const campo = `${letra}Manual` as const;
            return (
              <div className="campo" key={letra}>
                <label htmlFor={campo}>{letra === "a" ? "Intersección (a)" : "Pendiente (b)"}</label>
                <input
                  id={campo}
                  name={campo}
                  inputMode="text"
                  autoComplete="off"
                  defaultValue={valores[campo] ?? ""}
                  aria-invalid={Boolean(errores[campo])}
                />
                {errores[campo] && <span className="error">{errores[campo]}</span>}
              </div>
            );
          })}
          <span className="ayuda">Hasta 4 decimales. Pueden ser negativos.</span>
        </div>
      </fieldset>

      <button type="submit" disabled={enviando}>
        {enviando ? "Guardando…" : textoBoton}
      </button>
    </form>
  );
}
