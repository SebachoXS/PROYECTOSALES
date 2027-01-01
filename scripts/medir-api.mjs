// Mide los tiempos de respuesta de la API (RNF-03: menos de 2 segundos).
// Solo lectura: inicia sesión y hace peticiones GET; no cambia ningún dato.
//
// Variables de entorno:
//   API_URL      dirección del servidor, p. ej. https://proyecsales.onrender.com
//   API_CORREO   usuario con acceso al escenario
//   API_CLAVE    su contraseña (no la escriba en archivos del repositorio)
//   ESCENARIO_ID opcional; si falta, usa el primer escenario que se pueda calcular
//   PETICIONES   opcional; 20 por defecto
//
// Uso (PowerShell):
//   $env:API_URL="https://…"; $env:API_CORREO="…"; $env:API_CLAVE="…"; node scripts/medir-api.mjs

const LIMITE_MS = 2000;
const { API_URL, API_CORREO, API_CLAVE, ESCENARIO_ID } = process.env;
const PETICIONES = Number(process.env.PETICIONES ?? 20);

if (!API_URL || !API_CORREO || !API_CLAVE) {
  console.error("Faltan API_URL, API_CORREO o API_CLAVE.");
  process.exit(1);
}
if (!Number.isInteger(PETICIONES) || PETICIONES < 1) {
  console.error("PETICIONES debe ser un entero mayor que 0.");
  process.exit(1);
}

const base = `${API_URL.replace(/\/+$/, "")}/api/v1`;

/** Hace una petición y mide hasta recibir el cuerpo completo. */
async function pedir(ruta, opciones) {
  const inicio = performance.now();
  const respuesta = await fetch(base + ruta, opciones);
  const texto = await respuesta.text();
  return { estado: respuesta.status, texto, ms: performance.now() - inicio };
}

function exigir(r, ruta) {
  if (r.estado !== 200) throw new Error(`${ruta} respondió ${r.estado}: ${r.texto.slice(0, 200)}`);
  return JSON.parse(r.texto);
}

async function primerEscenario(cabeceras) {
  const { datos: empresas } = exigir(await pedir("/empresas", cabeceras), "/empresas");
  for (const empresa of empresas) {
    const ruta = `/empresas/${empresa.id}/escenarios`;
    const { datos: escenarios } = exigir(await pedir(ruta, cabeceras), ruta);
    for (const { id } of escenarios) {
      if ((await pedir(`/escenarios/${id}/resumen`, cabeceras)).estado === 200) return id;
    }
  }
  throw new Error("El usuario no tiene ningún escenario que se pueda calcular.");
}

try {
  // Primer acceso aparte: en el plan gratuito de Render el servidor puede estar dormido.
  const primero = await pedir("/openapi.json");
  console.log(`Servidor: ${API_URL}`);
  console.log(`Fecha: ${new Date().toISOString()}`);
  console.log(`Primer acceso (/openapi.json): ${primero.ms.toFixed(0)} ms, estado ${primero.estado}\n`);

  const sesion = await pedir("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ correo: API_CORREO, contrasena: API_CLAVE }),
  });
  const cabeceras = { headers: { authorization: `Bearer ${exigir(sesion, "/auth/login").token}` } };
  const id = ESCENARIO_ID ?? (await primerEscenario(cabeceras));

  console.log(`| Endpoint | Peticiones | Promedio (ms) | Máximo (ms) | Menos de ${LIMITE_MS} ms |`);
  console.log("|---|---|---|---|---|");
  for (const recurso of ["proyeccion", "presupuesto", "resumen"]) {
    const ruta = `/escenarios/${id}/${recurso}`;
    const tiempos = [];
    // Una por una: se mide la respuesta, no la carga simultánea.
    for (let i = 0; i < PETICIONES; i++) {
      const r = await pedir(ruta, cabeceras);
      exigir(r, ruta);
      tiempos.push(r.ms);
    }
    const promedio = tiempos.reduce((t, ms) => t + ms, 0) / tiempos.length;
    const maximo = Math.max(...tiempos);
    const cumple = maximo < LIMITE_MS;
    if (!cumple) process.exitCode = 1;
    console.log(
      `| /${recurso} | ${tiempos.length} | ${promedio.toFixed(0)} | ${maximo.toFixed(0)} | ${cumple ? "Sí" : "No"} |`,
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
