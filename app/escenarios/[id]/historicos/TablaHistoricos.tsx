"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { MINIMO_PERIODOS, validarFilas } from "@/lib/validaciones/historicos";
import { guardarHistoricos, type ResultadoHistoricos } from "./actions";
import estilos from "./historicos.module.css";

type Fila = { clave: number; etiqueta: string; unidades: string };

type Props = {
  escenarioId: string;
  unidadMedida: string;
  filasIniciales: { etiqueta: string; unidades: string }[];
};

/**
 * Convierte texto pegado desde Excel u otra hoja en filas.
 * Una columna → unidades; dos columnas (tabulador) → etiqueta y unidades.
 */
function leerPegado(texto: string): { etiqueta?: string; unidades?: string; valor: string }[] {
  return texto
    .replace(/\r/g, "")
    .split("\n")
    .filter((linea) => linea.trim() !== "")
    .map((linea) => {
      const columnas = linea.split("\t");
      return columnas.length >= 2
        ? { etiqueta: columnas[0].trim(), unidades: columnas[1].trim(), valor: "" }
        : { valor: columnas[0].trim() };
    });
}

export default function TablaHistoricos({ escenarioId, unidadMedida, filasIniciales }: Props) {
  const siguienteClave = useRef(filasIniciales.length);
  const [filas, setFilas] = useState<Fila[]>(() =>
    filasIniciales.map((fila, indice) => ({ clave: indice, ...fila })),
  );
  const [resultado, setResultado] = useState<ResultadoHistoricos | null>(null);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [guardando, iniciarGuardado] = useTransition();
  const enfocar = useRef<number | null>(null);
  const celdas = useRef(new Map<number, HTMLInputElement>());

  // Aviso del navegador si se intenta salir con cambios sin guardar.
  useEffect(() => {
    if (!sinGuardar) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sinGuardar]);

  // Enfoca la celda pedida después de agregar o moverse de fila.
  useEffect(() => {
    if (enfocar.current !== null) {
      celdas.current.get(enfocar.current)?.focus();
      enfocar.current = null;
    }
  });

  function marcarCambio() {
    setSinGuardar(true);
    setResultado(null);
  }

  function nuevaFila(datos: Partial<Fila> = {}): Fila {
    return { clave: siguienteClave.current++, etiqueta: "", unidades: "", ...datos };
  }

  function agregarFila() {
    const fila = nuevaFila();
    setFilas((actuales) => [...actuales, fila]);
    enfocar.current = fila.clave;
    marcarCambio();
  }

  function cambiar(clave: number, campo: "etiqueta" | "unidades", valor: string) {
    setFilas((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
    marcarCambio();
  }

  function eliminar(clave: number) {
    // X se renumera solo: es la posición de la fila en la tabla.
    setFilas((actuales) => actuales.filter((f) => f.clave !== clave));
    marcarCambio();
  }

  function pegar(
    indice: number,
    campo: "etiqueta" | "unidades",
    evento: React.ClipboardEvent<HTMLInputElement>,
  ) {
    const pegadas = leerPegado(evento.clipboardData.getData("text"));
    if (pegadas.length <= 1 && !evento.clipboardData.getData("text").includes("\t")) return;
    evento.preventDefault();
    setFilas((actuales) => {
      const copia = [...actuales];
      pegadas.forEach((pegada, desplazamiento) => {
        const destino = indice + desplazamiento;
        const base = copia[destino] ?? nuevaFila();
        // Dos columnas → etiqueta y unidades; una columna → el campo donde se pegó.
        copia[destino] =
          pegada.unidades !== undefined
            ? { ...base, etiqueta: pegada.etiqueta ?? "", unidades: pegada.unidades }
            : { ...base, [campo]: pegada.valor };
      });
      return copia;
    });
    marcarCambio();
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
      const respuesta = await guardarHistoricos(escenarioId, entrada);
      setResultado(respuesta);
      if (respuesta.ok) setSinGuardar(false);
    });
  }

  const n = filas.length;
  const suficientes = n >= MINIMO_PERIODOS;

  return (
    <div>
      <div className="tarjeta-cabecera">
        <div className="etiquetas" style={{ marginTop: 0 }}>
          <span className={suficientes ? "insignia insignia-ok" : "insignia insignia-aviso"}>
            {suficientes ? "✓" : "!"} {n} {n === 1 ? "período" : "períodos"} (mínimo {MINIMO_PERIODOS} para calcular)
          </span>
          {sinGuardar && <span className="insignia insignia-primaria">● Cambios sin guardar</span>}
        </div>
        <span className="ayuda">Consejo: pegue una columna (o etiqueta + unidades) copiada de Excel.</span>
      </div>

      {resultado?.error && <p className="error-general">{resultado.error}</p>}
      {resultado?.ok && resultado.mensaje && <p className="exito">{resultado.mensaje}</p>}
      {!suficientes && (
        <p className="aviso">
          Se necesitan al menos {MINIMO_PERIODOS} períodos históricos; hay {n}. Puede guardar, pero no podrá
          calcular.
        </p>
      )}

      {n === 0 ? (
        <div className="vacio">
          <strong>Sin ventas históricas</strong>
          Agregue el primer período o pegue los datos desde una hoja de cálculo.
        </div>
      ) : (
        <div className="tabla-contenedor">
          <table className={`tabla ${estilos.tabla}`}>
            <thead>
              <tr>
                <th className={`numero ${estilos.columnaX}`}>X</th>
                <th>Etiqueta</th>
                <th className="numero">Unidades ({unidadMedida})</th>
                <th className="acciones">
                  <span className="sr-solo">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila, indice) => {
                const errores = resultado?.erroresFilas?.[indice];
                const siguiente = filas[indice + 1];
                return (
                  <tr key={fila.clave}>
                    <td className="numero">{indice + 1}</td>
                    <td>
                      <input
                        className="celda"
                        aria-label={`Etiqueta del período ${indice + 1}`}
                        placeholder={`Período ${indice + 1}`}
                        value={fila.etiqueta}
                        maxLength={40}
                        onChange={(e) => cambiar(fila.clave, "etiqueta", e.target.value)}
                        onPaste={(e) => pegar(indice, "etiqueta", e)}
                        aria-invalid={Boolean(errores?.etiqueta)}
                      />
                      {errores?.etiqueta && <span className="error">{errores.etiqueta}</span>}
                    </td>
                    <td className="numero">
                      <input
                        className={`celda ${estilos.celdaNumero}`}
                        aria-label={`Unidades del período ${indice + 1}`}
                        inputMode="numeric"
                        value={fila.unidades}
                        ref={(el) => {
                          if (el) celdas.current.set(fila.clave, el);
                          else celdas.current.delete(fila.clave);
                        }}
                        onChange={(e) => cambiar(fila.clave, "unidades", e.target.value)}
                        onPaste={(e) => pegar(indice, "unidades", e)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            // Enter: baja a la fila siguiente; en la última, agrega otra.
                            if (siguiente) celdas.current.get(siguiente.clave)?.focus();
                            else agregarFila();
                          }
                        }}
                        aria-invalid={Boolean(errores?.unidades)}
                      />
                      {errores?.unidades && <span className="error">{errores.unidades}</span>}
                    </td>
                    <td className="acciones">
                      <button
                        type="button"
                        className="enlace enlace-peligro"
                        onClick={() => eliminar(fila.clave)}
                        aria-label={`Eliminar el período ${indice + 1}`}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className={estilos.botonera}>
        <button type="button" className="boton boton-secundario" onClick={agregarFila}>
          + Agregar período
        </button>
        <button type="button" className="boton" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}
