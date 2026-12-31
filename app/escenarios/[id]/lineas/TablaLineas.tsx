"use client";

import Decimal from "decimal.js";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { validarLineas, validarParticipacion } from "@/lib/validaciones/lineas";
import type { FilaLineaEntrada, ResultadoLineas } from "./actions";
import estilos from "./lineas.module.css";

type Campo = "nombre" | "participacion" | "precio";
type FilaInicial = FilaLineaEntrada & { /** N.º de subcategorías guardadas. */ subcategorias?: number };
type Fila = FilaInicial & { clave: number };

type Props = {
  /** La misma tabla edita las líneas principales y las subcategorías de una línea. */
  tipo: "linea" | "subcategoria";
  filasIniciales: FilaInicial[];
  /** Server Action que guarda todas las filas. */
  guardarFilas: (filas: FilaLineaEntrada[]) => Promise<ResultadoLineas>;
  /** Ruta base del enlace "Subcategorías (n)"; solo en las líneas principales. */
  rutaSubcategorias?: string;
};

const TEXTOS = {
  linea: {
    nombre: "línea",
    columna: "Línea",
    ejemplo: "p. ej. Damas",
    vacio: "Sin líneas de producto",
    ayudaVacio: "Agregue las líneas con su participación en las ventas y su precio.",
  },
  subcategoria: {
    nombre: "subcategoría",
    columna: "Subcategoría",
    ejemplo: "p. ej. Botas",
    vacio: "Sin subcategorías",
    ayudaVacio: "La línea se calcula con su propio precio. Agregue subcategorías para repartirla.",
  },
} as const;

/** Suma de participaciones con decimal.js; ignora celdas no numéricas. */
function sumarParticipacion(filas: Fila[]): Decimal {
  return filas.reduce((suma, fila) => {
    const texto = fila.participacion.trim().replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(texto) ? suma.plus(texto) : suma;
  }, new Decimal(0));
}

const texto = (valor: Decimal) => valor.toFixed().replace(".", ",");

export default function TablaLineas({ tipo, filasIniciales, guardarFilas, rutaSubcategorias }: Props) {
  const textos = TEXTOS[tipo];
  const siguienteClave = useRef(filasIniciales.length);
  const [filas, setFilas] = useState<Fila[]>(() =>
    filasIniciales.map((fila, indice) => ({ clave: indice, ...fila })),
  );
  const [resultado, setResultado] = useState<ResultadoLineas | null>(null);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [guardando, iniciarGuardado] = useTransition();

  // Aviso del navegador si se intenta salir con cambios sin guardar.
  useEffect(() => {
    if (!sinGuardar) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sinGuardar]);

  function marcarCambio() {
    setSinGuardar(true);
    setResultado(null);
  }

  function agregarFila() {
    setFilas((actuales) => [
      ...actuales,
      { clave: siguienteClave.current++, nombre: "", participacion: "", precio: "" },
    ]);
    marcarCambio();
  }

  function cambiar(clave: number, campo: Campo, valor: string) {
    setFilas((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
    marcarCambio();
  }

  function eliminar(clave: number) {
    const fila = filas.find((f) => f.clave === clave);
    if (
      fila?.subcategorias &&
      !window.confirm(`Al guardar, «${fila.nombre}» se eliminará con sus subcategorías (${fila.subcategorias}). ¿Quitarla?`)
    ) {
      return;
    }
    setFilas((actuales) => actuales.filter((f) => f.clave !== clave));
    marcarCambio();
  }

  function guardar() {
    const entrada = filas.map(({ id, nombre, participacion, precio }) => ({ id, nombre, participacion, precio }));
    const claves = filas.map((f) => f.clave);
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
      const respuesta = await guardarFilas(entrada);
      setResultado(respuesta);
      if (!respuesta.ok) return;
      setSinGuardar(false);
      // Las filas nuevas reciben su id: el próximo guardado las actualiza en vez de recrearlas.
      const idPorClave = new Map(claves.map((clave, i) => [clave, respuesta.ids?.[i]]));
      setFilas((actuales) => actuales.map((f) => ({ ...f, id: idPorClave.get(f.clave) ?? f.id })));
    });
  }

  const total = sumarParticipacion(filas);
  const sumaCorrecta = total.equals(100);
  const diferencia = new Decimal(100).minus(total);
  // CP-11 en vivo: sin líneas o suma distinta de 100 (se puede guardar como borrador).
  // Una línea sin subcategorías sí se puede calcular.
  const motivosBloqueo =
    tipo === "subcategoria" && filas.length === 0
      ? []
      : validarParticipacion(filas.length === 0 ? [] : [{ participacion: total }]);
  const ancho = Decimal.min(total, 100).toNumber();

  return (
    <div>
      <div className={estilos.medidor} aria-live="polite" hidden={tipo === "subcategoria" && filas.length === 0}>
        <div className={estilos.medidorTexto}>
          <span>
            Participación total: <strong>{texto(total)} %</strong> de 100 %
          </span>
          {sumaCorrecta ? (
            <span className="insignia insignia-ok">✓ Suma 100 %</span>
          ) : diferencia.isPositive() ? (
            <span className="insignia insignia-aviso">! Falta {texto(diferencia)} %</span>
          ) : (
            <span className="insignia insignia-error">! Sobra {texto(diferencia.abs())} %</span>
          )}
        </div>
        <div
          className={estilos.barra}
          role="progressbar"
          aria-label="Participación total"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={ancho}
        >
          <div
            className={`${estilos.relleno} ${sumaCorrecta ? estilos.rellenoOk : total.gt(100) ? estilos.rellenoError : ""}`}
            style={{ width: `${ancho}%` }}
          />
        </div>
      </div>

      {resultado?.error && <p className="error-general">{resultado.error}</p>}
      {resultado?.ok && resultado.mensaje && <p className="exito">{resultado.mensaje}</p>}
      {motivosBloqueo.map((motivo) => (
        <p key={motivo} className="aviso">
          {motivo} Puede guardar como borrador, pero no podrá calcular.
        </p>
      ))}

      {filas.length === 0 ? (
        <div className="vacio">
          <strong>{textos.vacio}</strong>
          {textos.ayudaVacio}
        </div>
      ) : (
        <div className="tabla-contenedor">
          <table className={`tabla ${estilos.tabla}`}>
            <thead>
              <tr>
                <th className={`numero ${estilos.columnaOrden}`}>Orden</th>
                <th>{textos.columna}</th>
                <th className="numero">Participación (%)</th>
                <th className="numero">Precio (USD)</th>
                <th className="acciones">
                  <span className="sr-solo">Acciones</span>
                </th>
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
                        className="celda"
                        aria-label={`Nombre de la ${textos.nombre} ${indice + 1}`}
                        placeholder={textos.ejemplo}
                        value={fila.nombre}
                        maxLength={60}
                        onChange={(e) => cambiar(fila.clave, "nombre", e.target.value)}
                        aria-invalid={Boolean(errores?.nombre)}
                      />
                      {errores?.nombre && <span className="error">{errores.nombre}</span>}
                      {rutaSubcategorias && fila.id && (
                        <Link
                          href={`${rutaSubcategorias}/${fila.id}`}
                          className={estilos.enlaceSubcategorias}
                          onClick={(e) => {
                            if (sinGuardar && !window.confirm("Hay cambios sin guardar. ¿Salir sin guardarlos?")) {
                              e.preventDefault();
                            }
                          }}
                        >
                          Subcategorías ({fila.subcategorias ?? 0})
                        </Link>
                      )}
                    </td>
                    <td className="numero">
                      <div className={estilos.conSufijo}>
                        <input
                          className={`celda ${estilos.celdaNumero}`}
                          aria-label={`Participación de la ${textos.nombre} ${indice + 1}`}
                          inputMode="decimal"
                          placeholder="0,00"
                          value={fila.participacion}
                          onChange={(e) => cambiar(fila.clave, "participacion", e.target.value)}
                          aria-invalid={Boolean(errores?.participacion)}
                        />
                        <span aria-hidden="true">%</span>
                      </div>
                      {errores?.participacion && <span className="error">{errores.participacion}</span>}
                    </td>
                    <td className="numero">
                      <div className={estilos.conSufijo}>
                        <span aria-hidden="true">$</span>
                        <input
                          className={`celda ${estilos.celdaNumero}`}
                          aria-label={`Precio de la ${textos.nombre} ${indice + 1}`}
                          inputMode="decimal"
                          placeholder="0,00"
                          value={fila.precio}
                          onChange={(e) => cambiar(fila.clave, "precio", e.target.value)}
                          aria-invalid={Boolean(errores?.precio)}
                        />
                      </div>
                      {errores?.precio && <span className="error">{errores.precio}</span>}
                    </td>
                    <td className="acciones">
                      <button
                        type="button"
                        className="enlace enlace-peligro"
                        onClick={() => eliminar(fila.clave)}
                        aria-label={`Eliminar la ${textos.nombre} ${indice + 1}`}
                      >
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
                <th className={sumaCorrecta ? "numero" : `numero ${estilos.totalIncorrecto}`}>{texto(total)} %</th>
                <th colSpan={2}></th>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <div className={estilos.botonera}>
        <button type="button" className="boton boton-secundario" onClick={agregarFila}>
          + Agregar {textos.nombre}
        </button>
        <div className="cabecera-acciones" style={{ alignItems: "center" }}>
          {sinGuardar && <span className="insignia insignia-primaria">● Cambios sin guardar</span>}
          <button type="button" className="boton" onClick={guardar} disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
