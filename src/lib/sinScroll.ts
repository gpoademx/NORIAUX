/*
 * Cajas a las que les falta poquito para caber: en lugar de un scroll de unos pixeles, se aprietan sus espacios
 * (márgenes, separaciones y altos de renglón) hasta que el contenido cabe. La letra no cambia de tamaño.
 *
 * - Todo el espaciado de Tailwind sale de --spacing (0.25rem): basta con bajarlo dentro de la caja, a lo más 18%, y
 *   juntar un poco los renglones. Los tres niveles están en global.css ([data-apretar]).
 * - Si ni así cabe (una lista larga), la caja se queda como estaba, con su scroll normal.
 * - Se vuelve a medir al cambiar el tamaño de la caja, su contenido o al abrir un drawer o una pestaña.
 * - En celular solo dentro de ventanas y drawers: lo demás se desplaza con la página completa.
 * Para dejar fuera una caja: data-sin-apretar.
 */
// También las que reciben el scroll de su contenedor (*:overflow-y-auto, en los pasos de la orden)
const CAJAS = ':is([class*="overflow-y-auto"], [class*="overflow-auto"], [class*="*:overflow-y-auto"] > *):not([data-sin-apretar])';
const NIVELES = ['1', '2', '3'];
const escritorio = matchMedia('(min-width: 48rem)');

const falta = (e: HTMLElement) => e.scrollHeight - e.clientHeight;

function ajustar(e: HTMLElement) {
  delete e.dataset.apretar;
  if (!e.clientHeight || !(escritorio.matches || e.closest('dialog'))) return;
  const f = falta(e);
  if (f <= 1 || f > e.clientHeight * 0.25 || !/auto|scroll/.test(getComputedStyle(e).overflowY)) return;
  e.dataset.apretar = NIVELES.find((n) => ((e.dataset.apretar = n), falta(e) <= 1)) ?? '';
  if (!e.dataset.apretar) delete e.dataset.apretar;
}

let pendiente = false;
const vigiladas = new WeakSet<Element>();
const tamanos = new ResizeObserver(() => programar());
function programar() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    document.documentElement.toggleAttribute('data-midiendo', true); // sin transiciones, para medir el tamaño final
    // En orden del documento: primero la caja de afuera, luego las de adentro
    for (const e of document.querySelectorAll<HTMLElement>(CAJAS)) {
      if (!vigiladas.has(e)) {
        vigiladas.add(e);
        tamanos.observe(e);
      }
      ajustar(e);
    }
    void document.body.offsetHeight; // fija el resultado antes de devolver las transiciones; si no, se animaría y se volvería a medir sin fin
    document.documentElement.removeAttribute('data-midiendo');
  });
}
programar();
new MutationObserver(programar).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-apilada'] });
export {};
