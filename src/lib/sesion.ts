/**
 * Sesión de la demo (mientras no hay servidor): quién entró, guardado en este navegador.
 * El Layout revisa antes de pintar que haya sesión; si no, manda a /login.
 * El rol con el que se ve la app sale del rol del usuario y se puede cambiar en "Ver la aplicación como".
 */
import type { Usuario } from '../data/permisos';
import type { Rol } from '../data/inicio';

export const CLAVE_SESION = 'flujo:sesion';
/** Contraseña de las cuentas de demostración */
export const CONTRASENA_DEMO = 'demo';
/** Quien aparece si alguien abre una pantalla sin haber entrado (no debería pasar: el Layout lo manda a /login) */
const POR_OMISION = 'Valentina Ortega';

export interface Sesion {
  id: string;
  nombre: string;
  email: string;
  /** Rol de la cuenta en Permisos (Ejecutivo, Aprobador, Administrador…) */
  puesto: string;
}

/** Rol con el que se ve la app según el rol de la cuenta */
export const rolDeUsuario = (puesto: string): Rol => (puesto === 'Administrador' ? 'admin' : puesto === 'Ejecutivo' ? 'ejecutivo' : 'aprobador');

export function leerSesion(): Sesion | null {
  try {
    const s = localStorage.getItem(CLAVE_SESION);
    return s ? (JSON.parse(s) as Sesion) : null;
  } catch {
    return null;
  }
}

export function iniciarSesion(u: Usuario) {
  const s: Sesion = { id: u.id, nombre: u.nombre, email: u.email, puesto: u.rol };
  localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
  localStorage.setItem('flujo:rol', rolDeUsuario(u.rol));
  // Cada entrada empieza con el menú abierto
  localStorage.removeItem('flujo:menu');
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  location.replace('/login');
}

/** Nombre de quien usa la app */
export const nombreActual = () => leerSesion()?.nombre ?? POR_OMISION;
export const primerNombre = () => nombreActual().split(' ')[0];
/** "Valentina Ortega" → "VO" */
export const iniciales = (nombre = nombreActual()) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
