/** Las 10 pestañas de Reportes de NORIA, en su orden. `listo`: ya está en FLUJO. */
import type { Pestana } from '../EncabezadoPestanas.astro';

export const reportes: (Pestana & { slug: string; listo?: boolean })[] = [
  { slug: 'ordenes', href: '/reportes/ordenes', label: 'Órdenes', icono: 'doc', texto: 'text-brand-soft', listo: true },
  { slug: 'entidades', href: '/reportes/entidades', label: 'Entidades', icono: 'building', texto: 'text-sky-fg', listo: true },
  { slug: 'duplicados', href: '/reportes/duplicados', label: 'Duplicados', icono: 'copy', texto: 'text-warn-fg', listo: true },
  { slug: 'isr-scp', href: '/reportes/isr-scp', label: 'ISR SCP', icono: 'percent', texto: 'text-s-scp', listo: true },
  { slug: 'flujos-excel', href: '/reportes/flujos-excel', label: 'Flujos Excel', icono: 'file', texto: 'text-ok-fg', listo: true },
  { slug: 'utilidad-corporativa', href: '/reportes/utilidad-corporativa', label: 'Utilidad corporativa', icono: 'trending', texto: 'text-violet-fg', listo: true },
  { slug: 'retenciones', href: '/reportes/retenciones', label: 'Retenciones entre empresas', icono: 'scale', texto: 'text-s-caja', listo: true },
  { slug: 'comisionistas', href: '/reportes/comisionistas', label: 'Comisiones por comisionista', icono: 'handshake', texto: 'text-s-sindicato', listo: true },
  { slug: 'tiempo-retornos', href: '/reportes/tiempo-retornos', label: 'Tiempo de retornos', icono: 'clock', texto: 'text-brand-soft', listo: true },
  { slug: 'metas', href: '/reportes/metas', label: 'Metas', icono: 'target', texto: 'text-ok-fg', listo: true },
];
