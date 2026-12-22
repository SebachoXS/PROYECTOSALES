"use client";

import { useRef, useState, useTransition } from "react";
import { MINIMO_PERIODOS, validarFilas } from "@/lib/validaciones/historicos";
import { guardarHistoricos, type ResultadoHistoricos } from "./actions";
import estilos from "./historicos.module.css";

type Fila = { clave: number; etiqueta: string; unidades: string };

type Props = {
  escenarioId: string;
  unidadMedida: string;
  filasIniciales: { etiqueta: string; unidades: string }[];
};

export default function TablaHistoricos({ escenarioId, unidadMedida, filasIniciales }: Props) {
  const siguienteClave = useRef(filasIniciales.length);
  const [filas, setFilas] = useState<Fila[]>(() =>
    filasIniciales.map((fila, indice) => ({ clave: indice, ...fila })),
  );
  const [resultado, setResultado] = useState<ResultadoHistoricos | null>(null);
  const [guardando, iniciarGuardado] = useTransition();
  const [enfocar, setEnfocar] = useState<number | null>(null);

  function nuevaFila(): Fila {
    return { clave: siguienteClave.current++, etiqueta: "", unidades: "" };
  }

  function agregarFila() {
    const fila = nuevaFila();
    setFilas((actuales) => [...actuales, fila]);
    setEnfocar(fila.clave);
    setResultado(null);
  }

  function cambiar(clave: number, campo: "etiqueta" | "unidades", valor: string) {
    setFilas((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
  }

  function eliminar(clave: number) {
    // X se renumera solo: es la posición de la fila en la tabla.
    setFilas((actuales) => actuales.filter((f) => f.clave !== clave));
    setResultado(null);
  }

  function guardar() {
    const entrada = filas.map(({ etiqueta, unidades }) => ({ etiqueta, unidades }));
    // Se valida primero en el navegador (mismas reglas que el servidor).
    const validacion = validarFilas(entrada);
    if (!validacion.ok) {
      setResultado({
        ok: false,
        erroresFilas: validacion.errores,
        error: "Corrija las celdas marcadas; no se guardó nada.",
      });
      return;
    }
    iniciarGuardado(async () => {
      setResultado(await guardarHistoricos(escenarioId, entrada));
    });
  }

  const n = filas.length;

  return (
    <div>
      <p className={n < MINIMO_PERIODOS ? `${estilos.contador} ${estilos.insuficiente}` : estilos.contador}>
        {n} {n === 1 ? "período" : "períodos"} (mínimo {MINIMO_PERIODOS} para calcular)
      </p>

      {resultado?.error && <p className="error-general">{resultado.error}</p>}
      {resultado?.ok && resultado.mensaje && <p className="exito">{resultado.mensaje}</p>}
      {n < MINIMO_PERIODOS && (
        <p className={estilos.aviso}>
          Se necesitan al menos {MINIMO_PERIODOS} períodos históricos; hay {n}. Puede guardar, pero
          no podrá calcular.
        </p>
      )}

      <table className={`tabla ${estilos.tabla}`}>
        <thead>
          <tr>
            <th className="numero">X</th>
            <th>Etiqueta</th>
            <th className="numero">Unidades ({unidadMedida})</th>
            <th>Eliminar</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, indice) => {
            const errores = resultado?.erroresFilas?.[indice];
            const esUltima = indice === filas.length - 1;
            return (
              <tr key={fila.clave}>
                <td className="numero">{indice + 1}</td>
                <td>
                  <input
                    aria-label={`Etiqueta del período ${indice + 1}`}
                    placeholder={`Período ${indice + 1}`}
                    value={fila.etiqueta}
                    maxLength={40}
                    onChange={(e) => cambiar(fila.clave, "etiqueta", e.target.value)}
                    aria-invalid={Boolean(errores?.etiqueta)}
                  />
                  {errores?.etiqueta && <span className="error">{errores.etiqueta}</span>}
                </td>
                <td className="numero">
                  <input
                    aria-label={`Unidades del período ${indice + 1}`}
                    inputMode="numeric"
                    value={fila.unidades}
                    ref={(el) => {
                      if (el && enfocar === fila.clave) {
                        el.focus();
                        setEnfocar(null);
                      }
                    }}
                    onChange={(e) => cambiar(fila.clave, "unidades", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (esUltima) agregarFila();
                      }
                    }}
                    aria-invalid={Boolean(errores?.unidades)}
                  />
                  {errores?.unidades && <span className="error">{errores.unidades}</span>}
                </td>
                <td>
                  <button type="button" className="enlace" onClick={() => eliminar(fila.clave)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className={estilos.botonera}>
        <button type="button" className={`boton ${estilos.secundario}`} onClick={agregarFila}>
          Agregar período
        </button>
        <button type="button" className="boton" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}
