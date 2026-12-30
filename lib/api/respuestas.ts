export type MotivosError = string[];

export function respuestaError(
  estado: number,
  codigo: string,
  mensaje: string,
  motivos?: MotivosError,
) {
  return Response.json(
    {
      error: {
        codigo,
        mensaje,
        ...(motivos?.length ? { motivos } : {}),
      },
    },
    { status: estado },
  );
}
