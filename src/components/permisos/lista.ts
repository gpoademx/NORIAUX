/** Las 4 pestañas de Permisos de NORIA, en su orden. `listo`: ya está en FLUJO. */
import type { Pestana } from '../EncabezadoPestanas.astro';

export const pestanasPermisos: (Pestana & { slug: string; listo?: boolean })[] = [
  { slug: 'usuarios', href: '/permisos', label: 'Usuarios', icono: 'user', texto: 'text-brand-soft', listo: true },
  { slug: 'invitados', href: '/permisos/invitados', label: 'Invitados', icono: 'mail', texto: 'text-warn-fg', listo: true },
  { slug: 'departamentos', href: '/permisos/departamentos', label: 'Departamentos', icono: 'building', texto: 'text-sky-fg', listo: true },
  { slug: 'auditoria', href: '/permisos/auditoria', label: 'Auditoría', icono: 'clock', texto: 'text-violet-fg', listo: true },
];
