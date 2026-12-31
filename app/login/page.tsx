import Link from "next/link";
import { iniciarSesion } from "./actions";

export const metadata = { title: "Iniciar sesión" };

const MENSAJES: Record<string, string> = {
  datos: "Complete el correo y la contraseña.",
  credenciales: "Correo o contraseña incorrectos.",
  gerente: "Tu cuenta es de consulta. Usa la aplicación móvil.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="contenedor-login">
      <section className="panel-login">
        <h1>ProyecSales</h1>
        <p>Inicie sesión para continuar.</p>

        {error && MENSAJES[error] && (
          <div className="aviso-error" role="alert">
            {MENSAJES[error]}
          </div>
        )}

        <form action={iniciarSesion} className="formulario-login">
          <label>
            Correo
            <input name="correo" type="email" autoComplete="username" required />
          </label>
          <label>
            Contraseña
            <input
              name="contrasena"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit" className="boton boton-primario">
            Iniciar sesión
          </button>
        </form>

        <Link href="/">Volver al inicio</Link>
      </section>
    </main>
  );
}
