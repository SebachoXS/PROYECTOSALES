import { autenticar } from "@/lib/api/autenticar";
import { filtroEmpresas } from "@/lib/auth/acceso";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const autenticacion = await autenticar(request);

  if ("respuesta" in autenticacion) {
    return autenticacion.respuesta;
  }

  const empresas = await prisma.empresa.findMany({
    where: filtroEmpresas(autenticacion.usuario),
    orderBy: { nombre: "asc" },
    select: {
      id: true,
      nombre: true,
      unidadMedida: true,
      moneda: true,
    },
  });

  return Response.json({ datos: empresas });
}
