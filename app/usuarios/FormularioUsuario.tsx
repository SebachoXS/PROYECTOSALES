"use client";

import { useActionState, useState } from "react";
import { ROLES, type Rol } from "@/lib/constantes";
import {
  NOMBRES_ROL,
  type ValoresFormularioUsuario,
} from "@/lib/validaciones/usuario";
import type { EstadoFormularioUsuario } from "./actions";
import estilos from "./usuarios.module.css";

type EmpresaOpcion = { id: string; nombre: string };

type Props = {
  accion: (
    estado: EstadoFormularioUsuario,
    formData: FormData,
  ) => Promise<EstadoFormularioUsuario>;
  empresas: EmpresaOpcion[];
  valoresIniciales?: ValoresFormularioUsuario;
  modo: "crear" | "editar";
  textoBoton: string;
};

const estadoInicial: EstadoFormularioUsuario = { ok: false, errores: {} };

export default function FormularioUsuario({
  accion,
  empresas,
  valoresIniciales,
  modo,
  textoBoton,
}: Props) {
  const [estado, ejecutar, enviando] = useActionState(accion, estadoInicial);
  const valores = estado.valores ??
    valoresIniciales ?? {
      nombre: "",
      correo: "",
      rol: "ANALISTA",
      empresaIds: [],
    };
  const { errores } = estado;
  const [rol, setRol] = useState(valores.rol);
  const esAdmin = rol === "ADMINISTRADOR";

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
        <label htmlFor="correo">Correo electrónico</label>
        <input
          id="correo"
          name="correo"
          type="email"
          autoComplete="off"
          defaultValue={valores.correo}
          aria-invalid={Boolean(errores.correo)}
          aria-describedby={errores.correo ? "error-correo" : undefined}
        />
        {errores.correo && (
          <span id="error-correo" className="error">
            {errores.correo}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="rol">Rol</label>
        <select
          id="rol"
          name="rol"
          value={rol}
          onChange={(e) => setRol(e.target.value)}
          aria-invalid={Boolean(errores.rol)}
          aria-describedby={errores.rol ? "error-rol" : undefined}
        >
          {ROLES.map((r: Rol) => (
            <option key={r} value={r}>
              {NOMBRES_ROL[r]}
            </option>
          ))}
        </select>
        {errores.rol && (
          <span id="error-rol" className="error">
            {errores.rol}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="contrasena">
          {modo === "crear" ? "Contraseña" : "Nueva contraseña (opcional)"}
        </label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="new-password"
          placeholder={
            modo === "crear"
              ? "Entre 8 y 72 bytes"
              : "Deje vacío para conservar la actual"
          }
          aria-invalid={Boolean(errores.contrasena)}
          aria-describedby={errores.contrasena ? "error-contrasena" : "ayuda-contrasena"}
        />
        <span id="ayuda-contrasena" className="ayuda">
          Entre 8 y 72 bytes UTF-8. Nunca se devuelve ni se muestra guardada.
        </span>
        {errores.contrasena && (
          <span id="error-contrasena" className="error">
            {errores.contrasena}
          </span>
        )}
      </div>

      <fieldset
        className={estilos.fieldset}
        aria-describedby={errores.empresaIds ? "error-empresas" : undefined}
      >
        <legend>Empresas asignadas</legend>
        {esAdmin ? (
          <p className="ayuda">
            El administrador tiene acceso a todas las empresas sin asignación manual.
          </p>
        ) : empresas.length === 0 ? (
          <p className="ayuda">No hay empresas registradas todavía.</p>
        ) : (
          <div className={estilos.empresasLista}>
            {empresas.map((empresa) => (
              <label key={empresa.id} className={estilos.empresaOpcion}>
                <input
                  type="checkbox"
                  name="empresaIds"
                  value={empresa.id}
                  defaultChecked={valores.empresaIds.includes(empresa.id)}
                />
                <span>{empresa.nombre}</span>
              </label>
            ))}
          </div>
        )}
        {errores.empresaIds && (
          <span id="error-empresas" className="error">
            {errores.empresaIds}
          </span>
        )}
      </fieldset>

      <button type="submit" disabled={enviando}>
        {enviando ? "Guardando…" : textoBoton}
      </button>
    </form>
  );
}
