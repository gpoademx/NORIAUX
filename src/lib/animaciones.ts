/*
 * Animaciones globales con Motion (se carga en el Layout, una vez por pantalla):
 * - Botones principales (azules): al presionarlos se reducen a 0.98 y regresan con un resorte sin rebote.
 *   Confirma que el clic se registró. Un solo listener para toda la página (también sirve para los botones
 *   que las pantallas crean después). No retrasa el clic: la animación corre aparte.
 * Valores en lib/movimiento.ts. Con "reducir movimiento" no se anima.
 */
import { cargarMotion, quieto, RESORTE, DISTANCIA } from './movimiento';

const PRINCIPAL = 'button.bg-brand, a.bg-brand';
// Su transición de CSS deja de tocar el tamaño para que solo el resorte lo mueva (los colores siguen igual)
const SIN_TAMANO = 'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow';

addEventListener(
  'pointerdown',
  (e) => {
    if (e.button !== 0 || quieto()) return;
    const boton = (e.target as Element).closest<HTMLElement>(PRINCIPAL);
    if (!boton || (boton as HTMLButtonElement).disabled || boton.getAttribute('aria-disabled') === 'true') return;
    // Se escucha el soltar de inmediato: si se suelta antes de que Motion cargue, no se anima (nunca queda reducido)
    let suelto = false;
    let motion: Awaited<ReturnType<typeof cargarMotion>> = null;
    const eventos = ['pointerup', 'pointercancel', 'pointerleave'] as const;
    const soltar = () => {
      suelto = true;
      for (const t of eventos) boton.removeEventListener(t, soltar);
      motion?.animate(boton, { scale: 1 }, RESORTE.regreso);
    };
    for (const t of eventos) boton.addEventListener(t, soltar);
    cargarMotion().then((m) => {
      if (!m || suelto) return;
      motion = m;
      boton.style.transitionProperty = SIN_TAMANO;
      m.animate(boton, { scale: DISTANCIA.presion }, RESORTE.presion);
    });
  },
  { passive: true },
);

// Motion se pide en cuanto la pantalla está libre, para que la primera animación no espere a cargarlo
const precargar = () => cargarMotion();
if ('requestIdleCallback' in window) requestIdleCallback(precargar, { timeout: 2000 });
else setTimeout(precargar, 600);

// Luz pequeña y tenue que sigue al mouse dentro de tarjetas, filas y cajas (ver global.css):
// se guarda la posición del mouse dentro del elemento en --mx / --my. Solo con mouse.
const CAJA = ':is(.rounded-xl, .rounded-2xl).border:is(.bg-panel, .bg-card):not(li > *, dialog, [popover])';
const REACCIONA = 'li:is([data-id], [data-codigo]) > [data-ver], [data-tarjetas] > li > :is(a, button), [data-kanban] li > :is(a, button), [data-filas] > li > :is(a, button)';
document.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target as Element | null;
    if (!t?.closest('#contenido')) return;
    // La tarjeta o renglón bajo el mouse y la caja que lo contiene (cada una con su propia luz)
    for (const el of [t.closest<HTMLElement>(REACCIONA), t.closest<HTMLElement>(CAJA)]) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  },
  { passive: true },
);
