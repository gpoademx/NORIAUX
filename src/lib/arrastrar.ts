/**
 * Arrastrar y soltar entre una lista y un esquema (Editar empresa › Traslados y Comisionistas de la empresa).
 * - Lo que se arrastra lleva data-arrastrar="código" y data-desde="lista" | "diagrama".
 * - Las dos zonas llevan data-soltar="lista" | "diagrama" dentro de `raiz`.
 * - De la lista al esquema agrega; del esquema a la lista quita. Solo se ilumina (data-sobre) la zona contraria.
 * Tocar o usar el teclado sigue funcionando aparte (botones +, ×): el arrastre es un atajo con el mouse.
 */
export function arrastrarYSoltar({ raiz, puede, agregar, quitar }: { raiz: HTMLElement; puede: () => boolean; agregar: (codigo: string) => void; quitar: (codigo: string) => void }) {
  let arrastrando: { codigo: string; desde: string } | null = null;
  const zonas = () => raiz.querySelectorAll<HTMLElement>('[data-soltar]');

  raiz.addEventListener('dragstart', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-arrastrar]');
    if (!el || !puede()) return;
    arrastrando = { codigo: el.dataset.arrastrar!, desde: el.dataset.desde! };
    e.dataTransfer?.setData('text/plain', arrastrando.codigo);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    el.classList.add('opacity-50');
  });
  raiz.addEventListener('dragend', (e) => {
    (e.target as HTMLElement).closest<HTMLElement>('[data-arrastrar]')?.classList.remove('opacity-50');
    arrastrando = null;
    for (const z of zonas()) delete z.dataset.sobre;
  });

  for (const zona of zonas()) {
    const sirve = () => !!arrastrando && arrastrando.desde !== zona.dataset.soltar;
    zona.addEventListener('dragover', (e) => {
      if (!sirve()) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      zona.dataset.sobre = '';
    });
    zona.addEventListener('dragleave', (e) => {
      if (!zona.contains(e.relatedTarget as Node | null)) delete zona.dataset.sobre;
    });
    zona.addEventListener('drop', (e) => {
      if (!sirve() || !arrastrando) return;
      e.preventDefault();
      delete zona.dataset.sobre;
      const { codigo } = arrastrando;
      arrastrando = null;
      if (zona.dataset.soltar === 'diagrama') agregar(codigo);
      else quitar(codigo);
    });
  }
}

/** Icono de agarre (⋮⋮) para lo que se arrastra */
export const agarre =
  '<svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5 shrink-0 fill-muted"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>';
