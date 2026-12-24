/** Utilidades de DOM para los scripts de cada paso. */
export const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const qa = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reinicia una animación de Tailwind en un elemento (para que se repita cada vez). */
export function animar(el: Element | null, clase: string) {
  if (!el) return;
  el.classList.remove(clase);
  void (el as HTMLElement).offsetWidth; // fuerza a reiniciar la animación
  el.classList.add(clase);
}

/** Cambia un texto y, si el valor cambió, lo hace destellar para llamar la atención. */
export function setText(el: Element | null, texto: string) {
  if (!el || el.textContent === texto) return;
  const habiaValor = !!el.textContent;
  el.textContent = texto;
  if (habiaValor) animar(el, 'animate-flash');
}

/** Anima la salida de un elemento y, al terminar, ejecuta `listo` (p. ej. quitarlo y redibujar). */
export function salir(el: Element | null, listo: () => void) {
  if (!el || menosMovimiento()) return listo();
  let hecho = false;
  const fin = () => {
    if (hecho) return;
    hecho = true;
    listo();
  };
  el.classList.add('animate-out', 'pointer-events-none');
  el.addEventListener('animationend', fin, { once: true });
  setTimeout(fin, 300); // por si el navegador no dispara el evento
}

/** Rellena el encabezado común (número de orden y cliente). */
export function fillHeader(orden: string, cliente: string, showTag = true) {
  const tag = q('[data-order-tag]');
  tag.textContent = `Orden ${orden}`;
  tag.hidden = !showTag;
  q('[data-client-name]').textContent = cliente || 'Cliente por elegir';
}

let toastTimer: number | undefined;
/** Muestra un mensaje temporal en el pie de acciones. */
export function toast(msg: string) {
  const el = q('[data-toast]');
  el.textContent = msg;
  el.hidden = false;
  animar(el, 'animate-toast');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => salir(el, () => {
    el.hidden = true;
    el.classList.remove('animate-out', 'pointer-events-none');
  }), 2500);
}

/** Habilita "continuar" y oculta la pista cuando el paso está listo. */
export function setReady(ready: boolean) {
  const btn = q<HTMLButtonElement>('[data-continue]');
  if (btn.disabled && ready) animar(btn, 'animate-pop'); // avisa que ya se puede continuar
  btn.disabled = !ready;
  q('[data-hint]').hidden = ready;
}
