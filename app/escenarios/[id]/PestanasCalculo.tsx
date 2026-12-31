import Link from "next/link";

const PESTANAS = [
  { ruta: "resultados", texto: "Resultados" },
  { ruta: "resumen", texto: "Resumen" },
] as const;

/** Pestañas para pasar entre el detalle del cálculo y el resumen del presupuesto. */
export default function PestanasCalculo({
  escenarioId,
  activa,
}: {
  escenarioId: string;
  activa: (typeof PESTANAS)[number]["ruta"];
}) {
  return (
    <nav aria-label="Vistas del cálculo" className="cabecera-acciones" style={{ marginBottom: "1.25rem" }}>
      {PESTANAS.map(({ ruta, texto }) => (
        <Link
          key={ruta}
          href={`/escenarios/${escenarioId}/${ruta}`}
          className={ruta === activa ? "boton boton-pequeno" : "boton boton-secundario boton-pequeno"}
          aria-current={ruta === activa ? "page" : undefined}
        >
          {texto}
        </Link>
      ))}
    </nav>
  );
}
