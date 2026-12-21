/** Las 7 pestañas de Configuración de NORIA, en su orden. `listo`: ya está en FLUJO. */
import type { Pestana } from '../EncabezadoPestanas.astro';

export const pestanasConfiguracion: (Pestana & { slug: string; listo?: boolean })[] = [
  { slug: 'sindicatos', href: '/configuracion', label: 'Sindicatos', icono: 'landmark', texto: 'text-s-sindicato', listo: true },
  { slug: 'ordenes-comisiones', href: '/configuracion/ordenes-comisiones', label: 'Órdenes y comisiones', icono: 'doc', texto: 'text-brand-soft', listo: true },
  { slug: 'limites-deposito', href: '/configuracion/limites-deposito', label: 'Límites de depósito', icono: 'wallet', texto: 'text-warn-fg', listo: true },
  { slug: 'fiscal-scp', href: '/configuracion/fiscal-scp', label: 'Fiscal SCP', icono: 'receipt', texto: 'text-ok-fg', listo: true },
  { slug: 'notificaciones', href: '/configuracion/notificaciones', label: 'Notificaciones', icono: 'mail', texto: 'text-sky-fg', listo: true },
  { slug: 'asistente', href: '/configuracion/asistente', label: 'Asistente', icono: 'star', texto: 'text-violet-fg', listo: true },
  { slug: 'mantenimiento', href: '/configuracion/mantenimiento', label: 'Mantenimiento', icono: 'gear', texto: 'text-muted', listo: true },
];
