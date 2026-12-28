/**
 * Lo que cada quien cambia en "Mi perfil" (nombre para mostrar, teléfono, departamento y foto), guardado en este
 * navegador por usuario. No toca su cuenta en Permisos: las órdenes, los permisos y el historial siguen ligados al
 * nombre de la cuenta (nombreActual), así nadie pierde sus órdenes por corregir su nombre.
 */
import { iniciales, leerSesion, nombreActual } from './sesion';

export interface Perfil {
  nombre: string;
  telefono: string;
  departamento: string;
  /** Imagen ya recortada (data URL) o vacío */
  foto: string;
}
const clave = () => `flujo:perfil:${leerSesion()?.id ?? 'demo'}`;

export function leerPerfil(): Partial<Perfil> {
  try {
    return JSON.parse(localStorage.getItem(clave()) ?? '{}') as Partial<Perfil>;
  } catch {
    return {};
  }
}
export function guardarPerfil(p: Perfil) {
  localStorage.setItem(clave(), JSON.stringify(p));
  document.dispatchEvent(new CustomEvent('flujo:perfil'));
}
export const nombreVisible = () => leerPerfil().nombre || nombreActual();

/** Foto o, si no hay, iniciales */
export function pintarAvatar(el: HTMLElement, foto = leerPerfil().foto ?? '', nombre = nombreVisible()) {
  if (!foto) return void (el.textContent = iniciales(nombre));
  const img = new Image();
  img.src = foto;
  img.alt = '';
  img.className = 'size-full rounded-[inherit] object-cover';
  el.replaceChildren(img);
}
