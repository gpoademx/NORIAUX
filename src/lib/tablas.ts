/**
 * Tablas apilables (ver ".tabla-apilable" en global.css):
 * - Si la tabla no cabe a lo ancho en su caja, se le pone data-apilada (cada fila se vuelve tarjetita);
 *   se vuelve a medir cuando cambia el ancho de la caja o las filas.
 * - A cada celda se le pone en data-label el texto de su encabezado, para mostrarlo junto al valor.
 * Funciona también con las filas que se pintan después (listas que se filtran o se paginan).
 * Se carga una sola vez desde el Layout.
 */
function etiquetar(tabla: HTMLTableElement) {
  const fila = tabla.tHead?.rows[tabla.tHead.rows.length - 1];
  if (!fila) return;
  const nombres: string[] = [];
  for (const th of fila.cells) {
    const texto = (th.getAttribute('aria-label') ?? th.textContent ?? '').replace(/[↑↓↕]/g, '').trim();
    for (let i = 0; i < th.colSpan; i++) nombres.push(texto);
  }
  for (const cuerpo of tabla.tBodies)
    for (const tr of cuerpo.rows) {
      let col = 0;
      for (const celda of tr.cells) {
        // Una celda que abarca varias columnas (p. ej. el encabezado de un día) no lleva etiqueta.
        const nombre = celda.colSpan > 1 ? '' : (nombres[col] ?? '');
        if (celda.dataset.label !== nombre && !celda.hasAttribute('data-label-fija')) celda.dataset.label = nombre;
        col += celda.colSpan;
      }
    }
  // Totales: cada monto con el nombre de su columna; "Total" y las celdas vacías van sin etiqueta
  for (const tr of tabla.tFoot?.rows ?? []) {
    let col = 0;
    for (const celda of tr.cells) {
      const nombre = col === 0 || celda.colSpan > 1 || !celda.textContent?.trim() ? '' : (nombres[col] ?? '');
      if (celda.dataset.label !== nombre) celda.dataset.label = nombre;
      col += celda.colSpan;
    }
  }
}

/** ¿Cabe la tabla sin apilar? Se mide en su forma normal y se decide. */
function medir(tabla: HTMLTableElement) {
  const caja = tabla.parentElement;
  if (!caja || !tabla.getClientRects().length) return;
  // Se mide con sus espacios normales: la caja puede estar apretada (lib/sinScroll)
  const apretada = tabla.closest<HTMLElement>('[data-apretar]');
  const nivel = apretada?.dataset.apretar;
  if (apretada) delete apretada.dataset.apretar;
  const html = document.documentElement;
  html.toggleAttribute('data-midiendo', true); // sin transiciones, para medir el tamaño final
  const antes = tabla.hasAttribute('data-apilada');
  tabla.removeAttribute('data-apilada');
  const noCabe = tabla.offsetWidth > caja.clientWidth + 1;
  tabla.toggleAttribute('data-apilada', noCabe);
  if (apretada) apretada.dataset.apretar = nivel;
  void tabla.offsetHeight; // fija el resultado antes de devolver las transiciones
  html.removeAttribute('data-midiendo');
  if (antes !== noCabe) tabla.dispatchEvent(new CustomEvent('tabla:apilada', { bubbles: true, detail: noCabe }));
}

const vigiladas = new WeakSet<HTMLTableElement>();
const anchos = new WeakMap<Element, number>();
const alCambiarTamano = new ResizeObserver((entradas) => {
  for (const e of entradas) {
    // Solo importa el ancho (al apilar cambia el alto y no debe volver a medirse por eso).
    const ancho = Math.round(e.contentRect.width);
    if (anchos.get(e.target) === ancho) continue;
    anchos.set(e.target, ancho);
    const tabla = e.target instanceof HTMLTableElement ? e.target : e.target.querySelector<HTMLTableElement>(':scope > table.tabla-apilable');
    if (tabla) medir(tabla);
  }
});
function vigilar(tabla: HTMLTableElement) {
  etiquetar(tabla);
  if (vigiladas.has(tabla)) return;
  vigiladas.add(tabla);
  medir(tabla);
  if (tabla.parentElement) alCambiarTamano.observe(tabla.parentElement);
  new MutationObserver(() => {
    etiquetar(tabla);
    medir(tabla);
  }).observe(tabla, { childList: true, subtree: true, characterData: true });
}
// Tablas que estaban ocultas (pestañas, vistas) y aparecen: se miden al mostrarse.
new MutationObserver((cambios) => {
  for (const c of cambios) {
    const el = c.target as Element;
    const tablas = el instanceof HTMLTableElement ? [el] : [...el.querySelectorAll<HTMLTableElement>('table.tabla-apilable')];
    for (const t of tablas) if (t.classList.contains('tabla-apilable')) medir(t);
  }
}).observe(document.body, { attributes: true, attributeFilter: ['hidden', 'open'], subtree: true });

const revisar = () => document.querySelectorAll<HTMLTableElement>('table.tabla-apilable').forEach(vigilar);
revisar();
// Tablas que aparecen después (diálogos, plantillas que se insertan); a lo más una revisión por cuadro.
let pendiente = false;
new MutationObserver(() => {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    revisar();
  });
}).observe(document.body, { childList: true, subtree: true });
