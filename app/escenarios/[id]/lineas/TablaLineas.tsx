"use client";

import Decimal from "decimal.js";
import { useRef, useState, useTransition } from "react";
import { validarLineas, validarParticipacion } from "@/lib/validaciones/lineas";
import { guardarLineas, type ResultadoLineas } from "./actions";
import estilos from "./lineas.module.css";

type Fila = { clave: number; nombre: string; participacion: string; precio: string };

type Props = {
  escenarioId: string;
  filasIniciales: { nombre: string; participacion: string; precio: string }[];
};

/** Suma de participaciones con decimal.js; ignora celdas no numéricas. */
function sumarParticipacion(filas: Fila[]): Decimal {
  return filas.reduce((suma, fila) => {
    const texto = fila.participacion.trim().replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(texto) ? suma.plus(texto) : suma;
  }, new Decimal(0));
}

export default function TablaLineas({ escenarioId, filasIniciales }: Props) {
  const siguienteClave = useRef(filasIniciales.length);
  const [filas, setFilas] = useState<Fila[]>(() =>
    filasIniciales.map((fila, indice) => ({ clave: indice, ...fila })),
  );
  const [resultado, setResultado] = useState<ResultadoLineas | null>(null);
  const [guardando, iniciarGuardado] = useTransition();

  function agregarFila() {
    setFilas((actuales) => [
      ...actuales,
      { clave: siguienteClave.current++, nombre: "", participacion: "", precio: "" },
    ]);
    setResultado(null);
  }

  function cambiar(clave: number, campo: "nombre" | "participacion" | "precio", valor: string) {
    setFilas((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
  }

  function eliminar(clave: number) {
    setFilas((actuales) => actuales.filter((f) => f.clave !== clave));
    setResultado(null);
  }

  function guardar() {
    const entrada = filas.map(({ nombre, participacion, precio }) => ({ nombre, participacion, precio }));
    // Se valida primero en el navegador (mismas reglas que el servidor).
    const validacion = validarLineas(entrada);
    if (!validacion.ok) {
      setResultado({
        ok: false,
        erroresFilas: validacion.errores,
        error: "Corrija las celdas marcadas; no se guardó nada.",
      });
      return;
    }
    iniciarGuardado(async () => {
      setResultado(await guardarLineas(escenarioId, entrada));
    });
  }

  const total = sumarParticipacion(filas);
  const sumaCorrecta = total.equals(100);
  // CP-11 en vivo: sin líneas o suma distinta de 100 (se puede guardar como borrador).
  const motivosBloqueo = validarParticipacion(filas.length === 0 ? [] : [{ participacion: total }]);

  return (
    <div>
      {resultado?.error && <p className="error-general">{resultado.error}</p>}
      {resultado?.ok && resultado.mensaje && <p className="exito">{resultado.mensaje}</p>}
      {motivosBloqueo.map((motivo) => (
        <p key={motivo} className="error-general">
          {motivo} Puede guardar como borrador, pero no podrá calcular.
        </p>
      ))}

      <table className={`tabla ${estilos.tabla}`}>
        <thead>
          <tr>
            <th className="numero">Orden</th>
            <th>Línea</th>
            <th className="numero">Participación (%)</th>
            <th className="numero">Precio (USD)</th>
            <th>Eliminar</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, indice) => {
            const errores = resultado?.erroresFilas?.[indice];
            return (
              <tr key={fila.clave}>
                <td className="numero">{indice + 1}</td>
                <td>
                  <input
                    aria-label={`Nombre de la línea ${indice + 1}`}
                    value={fila.nombre}
                    maxLength={60}
                    onChange={(e) => cambiar(fila.clave, "nombre", e.target.value)}
                    aria-invalid={Boolean(errores?.nombre)}
                  />
                  {errores?.nombre && <span className="error">{errores.nombre}</span>}
                </td>
                <td className="numero">
                  <input
                    aria-label={`Participación de la línea ${indice + 1}`}
                    inputMode="decimal"
                    value={fila.participacion}
                    onChange={(e) => cambiar(fila.clave, "participacion", e.target.value)}
                    aria-invalid={Boolean(errores?.participacion)}
                  />
                  {errores?.participacion && <span className="error">{errores.participacion}</span>}
                </td>
                <td className="numero">
                  <input
                    aria-label={`Precio de la línea ${indice + 1}`}
                    inputMode="decimal"
                    value={fila.precio}
                    onChange={(e) => cambiar(fila.clave, "precio", e.target.value)}
                    aria-invalid={Boolean(errores?.precio)}
                  />
                  {errores?.precio && <span className="error">{errores.precio}</span>}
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
        <tfoot>
          <tr>
            <th colSpan={2}>Total de participación</th>
            <th className={sumaCorrecta ? "numero" : `numero ${estilos.totalIncorrecto}`}>
              {total.toFixed().replace(".", ",")} %
            </th>
            <th colSpan={2}></th>
          </tr>
        </tfoot>
      </table>

      <div className={estilos.botonera}>
        <button type="button" className={`boton ${estilos.secundario}`} onClick={agregarFila}>
          Agregar línea
        </button>
        <button type="button" className="boton" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}
