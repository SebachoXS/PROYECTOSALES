import { IconoCandado, IconoCapas, IconoLogo, IconoTabla, IconoTendencia } from "@/app/_componentes/Iconos";
import { iniciarSesion } from "./actions";

export const metadata = { title: "Iniciar sesión" };

const MENSAJES: Record<string, string> = {
  datos: "Complete el correo y la contraseña.",
  credenciales: "Correo o contraseña incorrectos.",
  gerente: "Tu cuenta es de consulta. Usa la aplicación móvil.",
};

const FUNCIONES = [
  { icono: <IconoTendencia tamano={18} />, titulo: "Proyección", texto: "Mínimos cuadrados, igual que en Excel" },
  { icono: <IconoCapas tamano={18} />, titulo: "Distribución", texto: "Por línea, subcategoría y período" },
  { icono: <IconoTabla tamano={18} />, titulo: "Resumen", texto: "Ventas brutas y controles de cuadre" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="acceso">
      <section className="acceso-marca" aria-label="ProyecSales">
        <div className="acceso-logo">
          <span className="marca-logo" aria-hidden="true">
            <IconoLogo tamano={22} />
          </span>
          <span>
            ProyecSales
            <small>Presupuesto de ventas</small>
          </span>
        </div>

        <div className="acceso-centro">
          <div className="acceso-mensaje">
            <p className="acceso-etiqueta">Planificación comercial</p>
            <h1>
              Presupuestos de ventas <span>claros y exactos.</span>
            </h1>
            <p className="acceso-descripcion">
              Registra tus ventas históricas, proyecta con la recta de mínimos cuadrados y obtén el presupuesto por
              línea en segundos.
            </p>
          </div>

          <ul className="acceso-funciones">
            {FUNCIONES.map((f) => (
              <li key={f.titulo}>
                <span className="acceso-funcion-icono">{f.icono}</span>
                <span>
                  <strong>{f.titulo}</strong>
                  <small>{f.texto}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="acceso-formulario">
        <div className="acceso-tarjeta">
          <span className="acceso-tarjeta-icono" aria-hidden="true">
            <IconoCandado tamano={20} />
          </span>
          <h2>Bienvenido de nuevo</h2>
          <p className="acceso-subtitulo">Ingresa con tu correo y contraseña para continuar.</p>

          {error && MENSAJES[error] && (
            <div className="aviso-error" role="alert">
              {MENSAJES[error]}
            </div>
          )}

          <form action={iniciarSesion} className="formulario-login">
            <label>
              Correo
              <input name="correo" type="email" autoComplete="username" placeholder="nombre@empresa.com" required />
            </label>
            <label>
              Contraseña
              <input name="contrasena" type="password" autoComplete="current-password" placeholder="••••••••" required />
            </label>
            <button type="submit" className="boton boton-primario boton-bloque">
              Iniciar sesión
            </button>
          </form>

          <p className="acceso-seguro">
            <IconoCandado tamano={13} /> Sesión protegida con vencimiento automático
          </p>
        </div>

        <p className="acceso-pie">ProyecSales · Grupo 2 · 2026</p>
      </section>
    </main>
  );
}
