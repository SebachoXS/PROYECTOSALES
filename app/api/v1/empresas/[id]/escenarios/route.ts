import { z } from "zod";
import { autenticar, exigirEmpresa } from "@/lib/api/autenticar";
import { respuestaError } from "@/lib/api/respuestas";
import { prisma } from "@/lib/prisma";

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

  const empresa = await prisma.empresa.findUnique({
    where: { id: validacion.data },
    select: { id: true },
  });
  if (!empresa) {
    return respuestaError(404, "NO_ENCONTRADO", "La empresa no existe.");
  }

  const acceso = exigirEmpresa(autenticacion.usuario, empresa.id);
  if (acceso) return acceso;

  const escenarios = await prisma.escenario.findMany({
    where: { empresaId: empresa.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, nombre: true, tipoPeriodo: true, horizonte: true },
  });

  return Response.json({ datos: escenarios });
}
