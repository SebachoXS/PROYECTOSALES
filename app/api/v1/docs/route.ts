import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

export const runtime = "nodejs";

const require = createRequire(import.meta.url);

export async function GET() {
  const swaggerCss = readFileSync(
    join(require.resolve("swagger-ui-dist"), "..", "swagger-ui.css"),
    "utf8",
  );
  const swaggerBundle = readFileSync(
    join(require.resolve("swagger-ui-dist"), "..", "swagger-ui-bundle.js"),
    "utf8",
  );
  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>ProyecSales API</title>
    <style>${swaggerCss}</style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script>${swaggerBundle}</script>
    <script>
      window.onload = () => SwaggerUIBundle({
        url: "/api/v1/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
        layout: "BaseLayout"
      });
    </script>
  </body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
