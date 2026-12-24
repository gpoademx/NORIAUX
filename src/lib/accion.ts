/*
 * Acciones directas desde la dirección: ?accion=principal presiona, al terminar de cargar la pantalla,
 * su botón marcado con data-accion="principal" (el botón azul: Nuevo cliente, Nuevo fondeo…).
 * Lo usa el buscador (⌘K) para llevar directo a la acción. Después se quita «accion» de la dirección.
 */
const accion = new URLSearchParams(location.search).get('accion');

if (accion) {
  const presionar = () => {
    const u = new URL(location.href);
    u.searchParams.delete('accion');
    history.replaceState(history.state, '', u);
    const boton = [...document.querySelectorAll<HTMLElement>(`[data-accion~="${CSS.escape(accion)}"]`)].find(
      (x) => !(x as HTMLButtonElement).disabled && x.getClientRects().length > 0,
    );
    boton?.click();
  };
  // Espera a que la pantalla pinte lo suyo (algunos botones los prepara su script)
  const luego = () => setTimeout(presionar, 80);
  if (document.readyState === 'complete') luego();
  else addEventListener('load', luego, { once: true });
}
