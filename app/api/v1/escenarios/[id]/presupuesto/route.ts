import { z } from "zod";
import { autenticar, exigirEmpresa } from "@/lib/api/autenticar";
import { respuestaError } from "@/lib/api/respuestas";
import { serializarPresupuesto } from "@/lib/api/serializar";
import { obtenerCalculo } from "@/lib/escenarios/calcular";

export const runtime = "nodejs";

const esquemaId = z.string().min(1);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const autenticacion = await autenticar(request);
  if ("respuesta" in autenticacion) return autenticacion.respuesta;

  const { id } = await params;
  const validacion = esquemaId.safeParse(id);
  if (!validacion.success) {
    return respuestaError(400, "DATOS_INVALIDOS", "El id no es válido.");
  }

  const calculo = await obtenerCalculo(validacion.data);
  if (!calculo) {
    return respuestaError(404, "NO_ENCONTRADO", "El escenario no existe.");
  }

  const acceso = exigirEmpresa(
    autenticacion.usuario,
    calculo.escenario.empresaId,
  );
  if (acceso) return acceso;

  const datos = serializarPresupuesto(calculo);
  if (!datos) {
    return respuestaError(
      422,
      "CALCULO_BLOQUEADO",
      "El cálculo está bloqueado.",
      calculo.resultado.listo
        ? []
        : calculo.resultado.motivos.map((motivo) => motivo.mensaje),
    );
  }

  return Response.json(datos);
}
