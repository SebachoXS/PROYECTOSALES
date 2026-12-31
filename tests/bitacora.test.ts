import type { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { idUsuarioActual } from "@/lib/auth/usuarioActual";
import { registrarBitacora } from "@/lib/datos/bitacora";

/** Transacción falsa que guarda lo que se intentó escribir en la bitácora. */
function txFalsa() {
  const escritos: Record<string, unknown>[] = [];
  const tx = {
    bitacora: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        escritos.push(data);
        return data;
      },
    },
  } as unknown as Prisma.TransactionClient;
  return { tx, escritos };
}

describe("bitácora: quién hizo el cambio", () => {
  it("fuera de una petición web no hay usuario y no lanza error", async () => {
    await expect(idUsuarioActual()).resolves.toBeNull();
  });

  it("guarda el usuario indicado", async () => {
    const { tx, escritos } = txFalsa();
    await registrarBitacora(tx, {
      accion: "EDITAR",
      entidad: "EMPRESA",
      entidadId: "empresa-1",
      empresaId: "empresa-1",
      descripcion: "Empresa editada.",
      usuarioId: "usuario-7",
    });
    expect(escritos[0]).toMatchObject({ usuarioId: "usuario-7", entidad: "EMPRESA" });
  });

  it("sin usuario indicado ni sesión (seed o scripts) queda en null", async () => {
    const { tx, escritos } = txFalsa();
    await registrarBitacora(tx, {
      accion: "CREAR",
      entidad: "USUARIO",
      entidadId: "usuario-9",
      descripcion: "Usuario registrado.",
    });
    expect(escritos[0]).toMatchObject({ usuarioId: null, empresaId: null });
  });
});
