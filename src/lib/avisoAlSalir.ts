/**
 * Aviso al salir con cambios sin guardar (lo mismo que en las pantallas de Editar).
 * - Un enlace de la página (menú, pestañas, flecha de volver) pide confirmar con el modal del sistema.
 * - Recargar, cerrar la pestaña o ir atrás usa el aviso del navegador (es el único que permite).
 *
 * Por defecto hay cambios cuando algún formulario con su línea de estado ([data-estado]) tiene el
 * botón de Guardar habilitado: en Configuración, Guardar solo se habilita si algo cambió.
 */
import { confirmar } from './confirmar';

const formulariosConCambios = () =>
  [...document.querySelectorAll<HTMLFormElement>('form')].some((f) => {
    if (!f.querySelector('[data-estado]')) return false;
    const guardar = f.querySelector<HTMLButtonElement>('button[type="submit"]');
    return !!guardar && !guardar.disabled;
  });

export function avisoAlSalir({
  hayCambios = formulariosConCambios,
  mensaje = 'Tienes cambios sin guardar. Si sales, se pierden.',
}: { hayCambios?: () => boolean; mensaje?: string } = {}) {
  let saliendo = false;

  document.addEventListener(
    'click',
    async (e) => {
      if (saliendo || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      // La flecha de volver de las pantallas de Editar ya pregunta por su cuenta (y dentro del drawer solo lo cierra)
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-volver')) return;
      const destino = new URL(a.href, location.href);
      if (destino.origin !== location.origin) return;
      // Un ancla dentro de la misma página no sale de ella
      if (destino.pathname === location.pathname && destino.search === location.search && destino.hash) return;
      if (!hayCambios()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const ok = await confirmar({ titulo: '¿Salir sin guardar?', mensaje, aceptar: 'Salir sin guardar', cancelar: 'Seguir editando', tono: 'salir' });
      if (!ok) return;
      saliendo = true;
      location.assign(destino.href);
    },
    { capture: true },
  );

  addEventListener('beforeunload', (e) => {
    if (!saliendo && hayCambios()) e.preventDefault();
  });
}
