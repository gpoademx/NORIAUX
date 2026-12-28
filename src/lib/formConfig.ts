/** Lo que repiten los formularios de Configuración: cada tarjeta es un form con [data-seccion] y su propio Guardar. */
import { q } from './ui';
import { avisar, puedeAdministrar } from './directorio';

export const soloAdmin = () => {
  if (puedeAdministrar()) return true;
  avisar('Solo un administrador puede cambiar la configuración.');
  return false;
};
export const form = (s: string) => q<HTMLFormElement>(`[data-seccion="${s}"]`);
export const campo = (s: string, n: string) => form(s).elements.namedItem(n) as HTMLInputElement;

/** "Guardar" solo con cambios */
export function estado(s: string, cambio: boolean) {
  q<HTMLButtonElement>('button[type=submit]', form(s)).disabled = !cambio;
  q('[data-estado]', form(s)).textContent = cambio ? 'Sin guardar.' : 'Sin cambios.';
}
/** Pinta (o quita) el error de un campo; regresa si está bien */
export function error(s: string, n: string, texto = '') {
  const p = q(`[data-e="${n}"]`, form(s));
  p.hidden = !texto;
  p.textContent = texto;
  campo(s, n).toggleAttribute('aria-invalid', !!texto);
  return !texto;
}
