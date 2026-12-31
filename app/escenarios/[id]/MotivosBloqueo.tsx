import Link from "next/link";
import type { MotivoBloqueo } from "@/lib/calculo/tipos";
import estilos from "./MotivosBloqueo.module.css";

type Props = {
  escenarioId: string;
  motivos: MotivoBloqueo[];
  /** Hay cálculos anteriores guardados en el historial. */
  hayHistorial: boolean;
};

const ETIQUETAS: Record<MotivoBloqueo["codigo"], string> = {
  HISTORICOS_INVALIDOS: "! Ventas históricas",
  PARTICIPACION_INVALIDA: "! Líneas de producto",
  SUBCATEGORIAS_INCOMPLETAS: "! Subcategorías",
  REMANENTE_NEGATIVO: "! Reparto por línea",
};

/** Motivos por los que no se puede calcular, todos a la vez (Resultados y Resumen). */
export default function MotivosBloqueo({ escenarioId, motivos, hayHistorial }: Props) {
  return (
    <section className={`tarjeta ${estilos.bloqueo}`}>
      <div className="tarjeta-cabecera">
        <div>
          <h2>No se puede calcular todavía</h2>
          <p>
            Corrija {motivos.length === 1 ? "este motivo" : "estos motivos"} para obtener la ecuación y la
            proyección.
            {hayHistorial && " Los cálculos anteriores siguen guardados en el historial."}
          </p>
        </div>
      </div>
      <ul className={estilos.motivos}>
        {/* El código puede repetirse: la clave incluye el índice. */}
        {motivos.map((motivo, indice) => (
          <li key={`${motivo.codigo}-${indice}`}>
            <span className="insignia insignia-error">{ETIQUETAS[motivo.codigo]}</span>
            <span>{motivo.mensaje}</span>
            <Link
              href={`/escenarios/${escenarioId}/${motivo.codigo === "HISTORICOS_INVALIDOS" ? "historicos" : "lineas"}`}
              className="boton boton-secundario boton-pequeno"
            >
              Corregir
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
