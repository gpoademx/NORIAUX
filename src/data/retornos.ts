/**
 * Retornos al cliente para el reporte "Tiempo de retornos" (datos de ejemplo hasta que exista la base de datos).
 * Cuándo se registró la orden y cuándo se marcó «Pagado» su último retorno. Salen de las mismas órdenes que Reportes:
 * solo las aprobadas con dinero dispersado al cliente (lo que se queda en resguardo no cuenta).
 */
import type { OrdenReporte } from './reportes';

export interface Retorno {
  orden: OrdenReporte;
  registrada: Date;
  /** Sin fecha: nadie ha marcado «Pagado» el último retorno */
  pagado?: Date;
  /** Horas naturales; sin dato = no se puede medir */
  horas?: number;
  /** Por qué no se puede medir */
  motivo?: string;
}
const HORA = 3_600_000;
const huella = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function retornoDe(o: OrdenReporte): Retorno | null {
  if (o.estatus !== 'aprobada' || !(o.dispersado > 0)) return null;
  const h = huella(o.orden);
  const registrada = new Date(`${o.fecha}T${String(9 + (h % 9)).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}:00`);
  if (h % 7 === 0) return { orden: o, registrada };
  if (h % 9 === 0) return { orden: o, registrada, pagado: new Date(+registrada - 20 * HORA), motivo: 'El pago tiene fecha anterior al registro' };
  const horas = 5 + ((h >>> 4) % 58);
  return { orden: o, registrada, pagado: new Date(+registrada + horas * HORA), horas };
}
