/*
 * Índice del buscador (⌘K): acciones directas y pantallas. Las órdenes, clientes y el directorio
 * se agregan en el navegador (ver components/Buscador.astro), con lo que le toca ver a cada rol.
 * `k`: palabras extra que también encuentran el resultado (no se muestran).
 * `no`: roles que no ven el resultado (lo mismo que ocultan el menú y los botones de cada pantalla).
 * `href` con `?accion=principal`: abre la pantalla y presiona su botón principal (ver lib/accion.ts).
 */
import type { IconName } from '../components/Icon.astro';
import { pestanasPermisos } from '../components/permisos/lista';
import { partesConfiguracion } from '../components/configuracion/lista';
import { tiposContraparte } from './contrapartes';

type Rol = 'ejecutivo' | 'aprobador' | 'admin';
export type Entrada = { t: string; s: string; icon: IconName; href?: string; hacer?: 'nueva-orden' | 'recorrido' | 'tema'; k?: string | undefined; no?: Rol[]; sugerida?: boolean };

const sinEjecutivo: Rol[] = ['ejecutivo'];

export const acciones: Entrada[] = [
  { t: 'Nueva orden', s: 'Empieza la captura; el cliente se elige en el paso 1', icon: 'plus', hacer: 'nueva-orden', k: 'crear capturar iniciar operacion deposito', sugerida: true },
  { t: 'Revisar órdenes por aprobar', s: 'Pendientes', icon: 'check-square', href: '/pendientes', k: 'aprobar autorizar rechazar cola', no: sinEjecutivo, sugerida: true },
  { t: 'Nuevo cliente', s: 'Directorio › Clientes', icon: 'user', href: '/directorio/clientes?accion=principal', k: 'alta crear agregar', no: sinEjecutivo, sugerida: true },
  ...tiposContraparte.map((t): Entrada => ({
    t: `${t.femenino ? 'Nueva' : 'Nuevo'} ${t.nombre.toLowerCase()}`,
    s: `Directorio › ${t.plural}`,
    icon: t.icono as IconName,
    href: `/directorio/${t.slug}?accion=principal`,
    k: 'alta crear agregar',
    no: sinEjecutivo,
  })),
  { t: 'Replicar configuración de una empresa', s: 'Directorio › Empresas', icon: 'copy', href: '/directorio/empresa-replicar', k: 'copiar duplicar limites comisionistas traslados', no: sinEjecutivo },
  { t: 'Nuevo grupo empresarial', s: 'Directorio › Grupos empresariales', icon: 'briefcase', href: '/directorio/grupos?accion=principal', k: 'alta crear', no: sinEjecutivo },
  { t: 'Nueva estrategia', s: 'Estrategias', icon: 'm-estrategias', href: '/estrategias?accion=principal', k: 'flujo crear', no: sinEjecutivo },
  { t: 'Reportar incidencia', s: 'Incidencias', icon: 'm-incidencias', href: '/incidencias?accion=principal', k: 'problema error falla nueva', sugerida: true },
  { t: 'Nuevo efectivo', s: 'Fondos › Efectivos', icon: 'cash', href: '/fondos/efectivos?accion=principal', k: 'entrega caja' },
  { t: 'Nuevo fondeo', s: 'Fondos › Fondeos', icon: 'coins', href: '/fondos/fondeos?accion=principal', k: 'fondear cuenta' },
  { t: 'Nuevo usuario', s: 'Permisos › Usuarios', icon: 'user', href: '/permisos?accion=principal', k: 'alta invitar acceso cuenta' },
  { t: 'Nuevo departamento', s: 'Permisos › Departamentos', icon: 'building', href: '/permisos/departamentos?accion=principal', k: 'area' },
  { t: 'Nueva opción de catálogo', s: 'Catálogos', icon: 'm-catalogos', href: '/catalogos?accion=principal', k: 'lista agregar' },
  { t: 'Recorrido de 1 minuto', s: 'Te muestra dónde está cada cosa', icon: 'target', hacer: 'recorrido', k: 'ayuda tutorial guia tour como funciona' },
  { t: 'Cambiar modo día / noche', s: 'Apariencia', icon: 'eye', hacer: 'tema', k: 'claro oscuro tema colores' },
];

// Apartado Fondos (antes repartido en Tesorería)
const fondos: [string, string, string?][] = [
  ['fondeos', 'Fondeos', 'fondear sindicato empresa saldo'],
  ['efectivos', 'Efectivos', 'efectivo caja entrega en proceso'],
  ['saldos-a-favor', 'Saldos a favor', 'custodia resguardo saldo inicial cliente comisionista'],
  ['bancarizado', 'Bancarizado', 'bancarizar deposito banco efectivo'],
];

const reportes: [string, string][] = [
  ['ordenes', 'Reporte de órdenes'],
  ['entidades', 'Reporte de entidades'],
  ['duplicados', 'Duplicados'],
  ['isr-scp', 'ISR SCP'],
  ['flujos-excel', 'Flujos Excel'],
  ['utilidad-corporativa', 'Utilidad corporativa'],
  ['retenciones', 'Retenciones entre empresas'],
  ['comisionistas', 'Comisiones por comisionista'],
  ['tiempo-retornos', 'Tiempo de retornos'],
  ['metas', 'Metas de registros'],
];

export const pantallas: Entrada[] = [
  { t: 'Inicio', s: 'Menú', icon: 'm-inicio', href: '/', k: 'tablero home principal' },
  { t: 'Historial de órdenes', s: 'Órdenes', icon: 'list', href: '/ordenes', k: 'todas lista buscar' },
  { t: 'Pendientes', s: 'Órdenes por aprobar', icon: 'm-pendientes', href: '/pendientes', k: 'aprobar revisar', no: sinEjecutivo },
  // Tesorería está bloqueada por el momento: sus pantallas no salen en el buscador
  ...fondos.map(([slug, t, k]): Entrada => ({ t, s: 'Fondos', icon: 'coins', href: `/fondos/${slug}`, k })),
  { t: 'Clientes', s: 'Directorio', icon: 'm-directorio', href: '/directorio/clientes' },
  ...tiposContraparte.map((x): Entrada => ({ t: x.plural, s: 'Directorio', icon: x.icono as IconName, href: `/directorio/${x.slug}` })),
  { t: 'Grupos empresariales', s: 'Directorio', icon: 'briefcase', href: '/directorio/grupos' },
  { t: 'Estrategias', s: 'Catálogos', icon: 'm-estrategias', href: '/estrategias', k: 'flujos' },
  { t: 'Incidencias', s: 'Seguimiento', icon: 'm-incidencias', href: '/incidencias', k: 'problemas' },
  ...reportes.map(([slug, t]): Entrada => ({ t, s: 'Reportes', icon: 'm-reportes', href: `/reportes/${slug}`, k: 'excel exportar' })),
  { t: 'Auditoría contable', s: 'Seguimiento', icon: 'm-auditoria', href: '/auditoria', k: 'ledger inconsistencias' },
  { t: 'Historial de cambios', s: 'Seguimiento', icon: 'm-historial', href: '/historial', k: 'bitacora registro' },
  ...pestanasPermisos.map((p): Entrada => ({ t: p.label === 'Auditoría' ? 'Auditoría de permisos' : p.label, s: 'Permisos', icon: 'm-permisos', href: p.href, k: 'accesos' })),
  { t: 'Mi perfil', s: 'Tu cuenta', icon: 'user', href: '/cuenta/perfil', k: 'foto nombre telefono datos personales' },
  { t: 'Seguridad', s: 'Tu cuenta', icon: 'shield', href: '/cuenta/seguridad', k: 'cambiar contraseña password sesiones activas' },
  { t: 'Catálogos', s: 'Administración', icon: 'm-catalogos', href: '/catalogos', k: 'listas opciones' },
  ...partesConfiguracion.map((p): Entrada => ({ t: p.label, s: p.pestana === p.label ? 'Configuración' : `Configuración › ${p.pestana}`, icon: 'm-configuracion', href: p.href, k: `ajustes parametros ${p.k ?? ''}` })),
];

/** Íconos que el buscador pinta en el navegador (se preparan como plantillas) */
export const iconosBuscador: IconName[] = [...new Set<IconName>([...acciones, ...pantallas].map((e) => e.icon).concat(['doc', 'user', 'building', 'truck', 'club', 'percent', 'arrow-right']))];
