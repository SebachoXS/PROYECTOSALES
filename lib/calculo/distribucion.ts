import Decimal from "decimal.js";
import { redondearHalfUp } from "./redondeo";
import type { ValorNumerico } from "./tipos";

export type Reparto = {
  /** Unidades de cada parte, en el mismo orden que las participaciones. */
  partes: Decimal[];
  /** true si la última parte (el remanente) quedó negativa. */
  remanenteNegativo: boolean;
};

/**
 * Reparte un total entero entre participaciones (porcentajes):
 * todas menos la última reciben redondeo HALF_UP de total × participación ÷ 100;
 * la última recibe el remanente, así la suma es siempre exactamente el total.
 * Genérica: sirve para líneas (HU-12) y para subcategorías (HU-23).
 */
export function repartirConRemanente(total: ValorNumerico, participaciones: ValorNumerico[]): Reparto {
  if (participaciones.length === 0) {
    throw new Error("Se necesita al menos una participación para repartir.");
  }
  const totalD = new Decimal(total);
  const partes: Decimal[] = [];
  let asignado = new Decimal(0);

  participaciones.slice(0, -1).forEach((participacion) => {
    const parte = redondearHalfUp(totalD.times(participacion).dividedBy(100));
    partes.push(parte);
    asignado = asignado.plus(parte);
  });

  const remanente = totalD.minus(asignado);
  partes.push(remanente);
  return { partes, remanenteNegativo: remanente.isNegative() };
}
