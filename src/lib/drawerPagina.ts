/**
 * Formularios grandes (Nuevo cliente, Nueva empresa) en drawer: la misma pantalla con todas sus pestañas se carga
 * dentro de un drawer ancho, igual que los demás "Nuevo …". Si se abre la dirección directa, sigue siendo página.
 *
 * Lista (quien abre):   abrirPagina('/directorio/cliente', { alGuardar })
 * Pantalla (dentro):    salir(href) en lugar de location.href, y avisarGuardado() después de guardar.
 */
import { drawer, drawerCaja } from '../components/directorio/estilos';

type Mensaje = { flujo: 'cerrar' | 'guardado' | 'pedir-cerrar' };
const enviar = (w: Window | null, flujo: Mensaje['flujo']) => w?.postMessage({ flujo } satisfies Mensaje, location.origin);
const esMensaje = (e: MessageEvent): Mensaje['flujo'] | undefined => (e.origin === location.origin ? (e.data as Mensaje)?.flujo : undefined);

/** ¿Esta pantalla está dentro del drawer? (lo marca también el script del <head> para que no parpadee el menú) */
export const embebido = (() => {
  try {
    return !!window.frameElement?.hasAttribute('data-pagina-drawer');
  } catch {
    return false;
  }
})();

// ---------- Dentro del drawer ----------
/** Cierra el drawer (o, si es página normal, navega a href). */
export function salir(href: string) {
  if (embebido) enviar(window.parent, 'cerrar');
  else location.href = href;
}

/** Avisa a la lista que hay datos nuevos para que se actualice al cerrar. */
export function avisarGuardado() {
  if (embebido) enviar(window.parent, 'guardado');
}

if (embebido) {
  // La flecha de volver se vuelve la X del drawer
  const volver = document.querySelector<HTMLAnchorElement>('[data-volver]');
  if (volver) {
    volver.setAttribute('aria-label', 'Cerrar');
    volver.title = 'Cerrar';
    volver.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  }
  const pedirCierre = () => volver?.click(); // la propia pantalla pregunta si hay cambios sin guardar
  addEventListener('message', (e) => {
    if (esMensaje(e) === 'pedir-cerrar') pedirCierre();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    e.preventDefault(); // si no, el mismo Esc cerraría al instante el "¿Salir sin guardar?"
    pedirCierre();
  });
}

// ---------- En la lista ----------
let dlg: HTMLDialogElement | undefined;
let marco: HTMLIFrameElement;
let guardado = false;
let alGuardar: (() => void) | undefined;

function crear() {
  dlg = document.createElement('dialog');
  dlg.className = `${drawer} sm:max-w-[min(100vw,max(72vw,70rem))]`;
  dlg.setAttribute('aria-label', 'Formulario');
  dlg.innerHTML = `<div class="${drawerCaja} overflow-hidden"><iframe data-pagina-drawer title="Formulario" class="block size-full border-0 bg-transparent"></iframe></div>`;
  document.body.append(dlg);
  marco = dlg.querySelector('iframe')!;
  const pedir = () => enviar(marco.contentWindow, 'pedir-cerrar');
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    pedir();
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) pedir();
  });
  marco.addEventListener('load', () => {
    const doc = marco.contentDocument;
    if (doc?.title) {
      marco.title = doc.title;
      dlg!.setAttribute('aria-label', doc.title.split(' · ')[0]);
    }
    marco.contentWindow?.focus();
  });
  addEventListener('message', (e) => {
    const m = esMensaje(e);
    if (e.source !== marco.contentWindow || !m) return;
    if (m === 'guardado') guardado = true;
    if (m === 'cerrar') cerrar();
  });
}

function cerrar() {
  if (!dlg?.open) return;
  dlg.close();
  if (guardado) alGuardar?.();
  guardado = false;
  // Se vacía cuando termina de salir el drawer
  setTimeout(() => {
    if (!dlg!.open) marco.src = 'about:blank';
  }, 320);
}

export function abrirPagina(url: string, opciones: { alGuardar?: () => void } = {}) {
  if (!dlg) crear();
  guardado = false;
  alGuardar = opciones.alGuardar;
  marco.src = url;
  dlg!.showModal();
}
