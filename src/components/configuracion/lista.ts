/**
 * Las secciones de Configuración de NORIA, juntas en 4 pestañas según lo que comparten.
 * Cada sección conserva su dirección; si la pestaña tiene varias, se cambia con los botones de abajo de las pestañas.
 */
import type { IconName } from '../Icon.astro';
import type { Pestana } from '../EncabezadoPestanas.astro';

interface Parte {
  slug: string;
  href: string;
  label: string;
  icono: IconName;
  /** Palabras con las que también lo encuentra el buscador */
  k?: string;
}

export const pestanasConfiguracion: (Pestana & { partes: Parte[] })[] = [
  {
    href: '/configuracion',
    label: 'Órdenes',
    icono: 'doc',
    texto: 'text-brand-soft',
    partes: [
      { slug: 'sindicatos', href: '/configuracion', label: 'Sindicatos', icono: 'landmark' },
      { slug: 'ordenes-comisiones', href: '/configuracion/ordenes-comisiones', label: 'Órdenes y comisiones', icono: 'doc', k: 'iva tarifas impresion imprimir tope traslados tolerancia resguardo' },
      { slug: 'bancos', href: '/configuracion/bancos', label: 'Bancos', icono: 'card', k: 'sin comision traslado externa' },
    ],
  },
  {
    href: '/configuracion/limites-deposito',
    label: 'Límites y avisos',
    icono: 'wallet',
    texto: 'text-warn-fg',
    partes: [
      { slug: 'limites-deposito', href: '/configuracion/limites-deposito', label: 'Límites de depósito', icono: 'wallet' },
      { slug: 'notificaciones', href: '/configuracion/notificaciones', label: 'Notificaciones', icono: 'mail' },
    ],
  },
  {
    href: '/configuracion/fiscal-scp',
    label: 'Fiscal SCP',
    icono: 'receipt',
    texto: 'text-ok-fg',
    partes: [{ slug: 'fiscal-scp', href: '/configuracion/fiscal-scp', label: 'Fiscal SCP', icono: 'receipt' }],
  },
  {
    href: '/configuracion/empresa',
    label: 'Sistema',
    icono: 'gear',
    texto: 'text-violet-fg',
    partes: [
      { slug: 'empresa', href: '/configuracion/empresa', label: 'Empresa y metas', icono: 'building', k: 'nombre logo tiempo retornos registros' },
      { slug: 'asistente', href: '/configuracion/asistente', label: 'Asistente', icono: 'star' },
      { slug: 'mantenimiento', href: '/configuracion/mantenimiento', label: 'Mantenimiento', icono: 'gear' },
    ],
  },
];

/** Cada sección con el nombre de su pestaña (para el buscador) */
export const partesConfiguracion = pestanasConfiguracion.flatMap((p) => p.partes.map((x) => ({ ...x, pestana: p.label })));
