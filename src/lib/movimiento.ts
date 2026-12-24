/*
 * Movimiento de NORIA: duraciones, curvas y resortes de las animaciones hechas con Motion, en un solo lugar.
 * (Las animaciones de CSS que ya existían conservan sus valores en global.css: --animate-*, --ease-*.)
 *
 * Reglas:
 * - Solo transform y opacity.
 * - Interacciones de 150 a 300 ms; superficies grandes, máximo 500 ms. Resortes sin rebote.
 * - Con "reducir movimiento": nada se desplaza ni cambia de tamaño; a lo más, un cambio de opacidad.
 * - Motion se carga con import() y, si no llega, todo funciona igual sin animación (nunca se oculta nada antes).
 */

/** Duraciones en segundos */
export const DURACION = {
  /** Botón que se presiona */
  presion: 0.15,
  /** Algo pequeño que aparece junto a lo que lo abrió (menú del perfil) */
  aparecer: 0.15,
  /** Cambio de vista de una lista (lista / cuadrícula / kanban): superficie grande */
  vista: 0.34,
  /** Destello de vidrio que cruza una pastilla mientras se desliza */
  brillo: 0.45,
  /** Aviso que se va */
  salida: 0.2,
  /** Tarjeta que aparece sobre la pantalla (recorrido) */
  tarjeta: 0.2,
  /** Sacudida de error */
  error: 0.3,
  /** Entrada de una superficie grande (login) */
  superficie: 0.3,
} as const;

/** Curvas (cubic-bezier) */
export const CURVA = {
  /** Llega rápido y se asienta suave: para lo que aparece */
  salida: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Arranca suave y se va rápido: para lo que desaparece */
  entrada: [0.5, 0, 0.75, 0] as [number, number, number, number],
} as const;

/** Resortes, siempre sin rebote */
export const RESORTE = {
  /** Botón al presionarse */
  presion: { type: 'spring', bounce: 0, duration: DURACION.presion },
  /** Botón al soltarse */
  regreso: { type: 'spring', bounce: 0, duration: 0.3 },
  /** Pastilla de un filtro o pestaña que se desliza a la opción elegida: suave, con un asentamiento apenas visible */
  desliza: { type: 'spring', bounce: 0.12, duration: 0.42 },
} as const;

/** Distancias en px */
export const DISTANCIA = {
  /** Entrada de superficies grandes (login) */
  superficie: 16,
  /** Tarjeta del recorrido */
  tarjeta: 8,
  /** Contenido de una lista al cambiar de vista */
  vista: 14,
  /** Aviso que se va */
  aviso: 6,
  /** Menú pequeño que aparece */
  menu: 4,
  /** Sacudida de error */
  error: 6,
  /** Escala del botón presionado */
  presion: 0.98,
} as const;

/** ¿La persona pidió menos movimiento? */
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type Motion = typeof import('motion');
let cargando: Promise<Motion | null> | undefined;
/** Carga Motion una sola vez. Si falla, devuelve null y quien lo usa sigue sin animación. */
export const cargarMotion = () => (cargando ??= import('motion').catch(() => null));

/**
 * Hace desaparecer un elemento (opacidad y, si se puede, unos px hacia abajo) y luego llama a `listo`.
 * Devuelve una función para cancelarlo (p. ej. si el aviso vuelve a mostrarse antes de terminar).
 */
export function desaparecer(el: HTMLElement, listo: () => void, distancia: number = DISTANCIA.aviso) {
  let cancelado = false;
  let parar: (() => void) | undefined;
  const limpiar = () => {
    el.style.opacity = '';
    el.style.transform = '';
  };
  cargarMotion().then((m) => {
    if (cancelado) return;
    if (!m) return listo();
    const anim = m.animate(el, quieto() ? { opacity: [1, 0] } : { opacity: [1, 0], y: [0, distancia] }, { duration: DURACION.salida, ease: CURVA.entrada });
    parar = () => anim.stop();
    anim.finished.then(() => {
      if (cancelado) return;
      listo();
      limpiar();
    });
  });
  return () => {
    cancelado = true;
    parar?.();
    limpiar();
  };
}

/** Hace aparecer un elemento que ya es visible: opacidad y, si se puede, un pequeño desplazamiento hacia su lugar. */
export function aparecer(el: HTMLElement | HTMLElement[], { y = 0, escala = 1, duracion = DURACION.aparecer as number }: { y?: number; escala?: number; duracion?: number } = {}) {
  cargarMotion().then((m) => {
    if (!m) return;
    const mover = !quieto() && (y || escala !== 1);
    m.animate(el, mover ? { opacity: [0, 1], y: [y, 0], scale: [escala, 1] } : { opacity: [0, 1] }, { duration: duracion, ease: CURVA.salida });
  });
}
