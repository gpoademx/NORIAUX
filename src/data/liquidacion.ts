/**
 * Tesorería · Liquidación a proveedores (mismo proceso que NORIA).
 * Comisión mensual de un proveedor por el volumen transferido y la compra de tarjetas devengados en un período.
 * Solo cuenta lo que ya salió de una cuenta de origen: una dispersión sin cuenta de origen todavía
 * no movió dinero, así que no devenga.
 */

export type ConceptoDevengo = 'volumen' | 'tarjetas';

export interface Devengo {
  /** Código del proveedor en el Directorio (PRV-…) */
  proveedor: string;
  /** AAAA-MM */
  periodo: string;
  concepto: ConceptoDevengo;
  monto: number;
}

export const conceptos: Record<ConceptoDevengo, string> = {
  volumen: 'Volumen transferido',
  tarjetas: 'Compra de tarjetas',
};

/** En NORIA el selector solo ofrece a EFEVOO PAY SAPI. */
export const proveedoresLiquidacion = ['PRV-00017'];

/** En NORIA no hay volumen ni compra de tarjetas devengados todavía. */
export const devengosEjemplo: Devengo[] = [];
