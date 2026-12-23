/**
 * Regla de NORIA: el ejecutivo solo ve sus propias órdenes; el aprobador y el admin ven las de todo el equipo.
 * Aplica en Inicio, Historial, Reportes y Tesorería. Solo filtra lo que se muestra (lo guardado no cambia).
 */
import { visiblesPara } from '../data/ordenesInicio';
import { ordenesReporte } from '../data/reportes';
import { nombreActual } from './sesion';

const esEjecutivo = () => (document.documentElement.dataset.rol ?? 'ejecutivo') === 'ejecutivo';

/** Las órdenes que puede ver quien inició sesión */
export const ordenesVisibles = () => visiblesPara(document.documentElement.dataset.rol ?? 'ejecutivo', nombreActual());

/** Filtra cualquier lista por su ejecutivo (o por el de la orden a la que pertenece) */
export function soloMias<T>(lista: T[], ejecutivoDe: (x: T) => string | undefined): T[] {
  if (!esEjecutivo()) return lista;
  const yo = nombreActual();
  return lista.filter((x) => ejecutivoDe(x) === yo);
}

/** Ejecutivo de una orden por su folio */
export const ejecutivoDeOrden = (folio: string) => ordenesReporte.find((o) => o.orden === folio)?.ejecutivo;

/** Al cambiar "Ver la aplicación como", la pantalla se vuelve a armar con lo que le toca a ese rol */
export const recargarAlCambiarRol = () => document.addEventListener('flujo:rol', () => location.reload());
