/**
 * Carga de archivos adjuntos con animación (referencia: REFERENCIAS/UPLOAD.mov).
 * Se engancha sola a todos los campos de archivo (<label> con un <input type="file"> dentro), sin cambiar su lógica:
 *
 * - Al arrastrar un archivo encima: borde punteado verde y "Suelta para subir"; al soltarlo se usa como si se eligiera.
 * - Si la subida se demora (más de medio segundo): la miniatura del archivo entra al campo y lo recorre como avance,
 *   con el contorno abultado a su alrededor y el porcentaje arriba (gris, ámbar cerca del final, verde al terminar).
 *   Al 100 % el campo se llena de verde, aparece la palomita, se encoge a "Listo" con unas burbujitas y desaparece,
 *   dejando el campo con el nombre del archivo como siempre.
 *
 * FLUJO es solo frontend: la subida se simula a ~1 MB/s (un PDF de 3 MB tarda unos 3 s; uno de 200 KB, nada).
 */

const VELOCIDAD = 1_000_000; // bytes por segundo (simulado)
const MINIMO_MS = 500; // si tarda menos que esto, no se muestra la animación

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

const campoDe = (el: EventTarget | null) => {
  const label = (el as HTMLElement | null)?.closest?.('label');
  const input = label?.querySelector<HTMLInputElement>('input[type="file"]');
  return label && input && !input.disabled ? { label, input } : null;
};

/** Pone el campo en posición relativa (para la capa encima) sin tocar su diseño. */
function preparar(label: HTMLLabelElement) {
  if (getComputedStyle(label).position === 'static') label.style.position = 'relative';
}

// ---------- Arrastrar y soltar ----------
let arrastreActual: HTMLLabelElement | null = null;
function quitarArrastre() {
  arrastreActual?.querySelector('[data-subida-arrastre]')?.remove();
  arrastreActual = null;
}
document.addEventListener('dragover', (e) => {
  const c = campoDe(e.target);
  if (!c || !e.dataTransfer?.types.includes('Files')) return quitarArrastre();
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  if (arrastreActual === c.label) return;
  quitarArrastre();
  arrastreActual = c.label;
  preparar(c.label);
  const capa = document.createElement('span');
  capa.dataset.subidaArrastre = '';
  capa.setAttribute('aria-hidden', 'true');
  capa.className =
    'pointer-events-none absolute -inset-px z-20 flex items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-ok bg-ok-bg text-xs font-semibold text-ok-fg animate-pop';
  capa.innerHTML = `${iconoNube('size-4')}<span>Suelta para subir</span>`;
  c.label.append(capa);
});
document.addEventListener('dragleave', (e) => {
  if (arrastreActual && !arrastreActual.contains(e.relatedTarget as Node | null)) quitarArrastre();
});
document.addEventListener('drop', (e) => {
  const c = campoDe(e.target);
  quitarArrastre();
  if (!c || !e.dataTransfer?.files.length) return;
  e.preventDefault();
  const dt = new DataTransfer();
  for (const f of [...e.dataTransfer.files].slice(0, c.input.multiple ? undefined : 1)) dt.items.add(f);
  c.input.files = dt.files;
  c.input.dispatchEvent(new Event('change', { bubbles: true }));
});

// ---------- Subida ----------
document.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  if (input?.type !== 'file' || !input.files?.length) return;
  const label = input.closest('label');
  if (!label) return;
  const archivo = input.files[0];
  const ms = (archivo.size / VELOCIDAD) * 1000;
  if (ms < MINIMO_MS) return; // rápido: sin animación
  subir(label, archivo, ms);
});

const extension = (nombre: string) => (nombre.split('.').pop() ?? '').slice(0, 4).toUpperCase();
const colorExt = (ext: string) =>
  ext === 'PDF' ? 'bg-danger' : ['JPG', 'JPEG', 'PNG', 'HEIC', 'WEBP'].includes(ext) ? 'bg-sky' : ['CSV', 'XLS', 'XLSX', 'OFX', 'XML'].includes(ext) ? 'bg-ok-strong' : 'bg-brand';

const iconoNube = (clase: string) =>
  `<svg viewBox="0 0 24 24" class="${clase}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 9.5"/><path d="M12 12v8M9 15l3-3 3 3"/></svg>`;
const iconoPalomita = (clase: string) =>
  `<svg viewBox="0 0 24 24" class="${clase}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function subir(label: HTMLLabelElement, archivo: File, ms: number) {
  preparar(label);
  label.querySelector('[data-subida]')?.remove();
  label.dataset.subiendo = ''; // oculta el contenido del campo mientras la capa está encima (ver global.css)
  const ext = extension(archivo.name);
  const capa = document.createElement('span');
  capa.dataset.subida = '';
  capa.setAttribute('role', 'progressbar');
  capa.setAttribute('aria-label', `Subiendo ${archivo.name}`);
  capa.setAttribute('aria-valuemin', '0');
  capa.setAttribute('aria-valuemax', '100');
  capa.className = 'subida pointer-events-none absolute -inset-px z-20 rounded-[inherit]';
  capa.innerHTML = `
    <span class="subida-carril absolute inset-0 flex items-center overflow-hidden rounded-[inherit] border border-line-strong bg-field">
      <span class="grid h-full w-10 shrink-0 place-items-center border-r border-line-soft text-muted">${iconoNube('size-4')}</span>
      <span class="min-w-0 flex-1 truncate px-3 text-center text-xs font-medium text-fg">${esc(archivo.name)}</span>
      <span data-relleno class="subida-relleno absolute inset-0 origin-right scale-x-0 bg-ok-strong"></span>
      <span data-listo class="absolute inset-0 flex items-center justify-center gap-1.5 text-xs font-semibold text-white opacity-0">${iconoPalomita('size-4')}<span data-listo-texto>Listo</span></span>
    </span>
    <span data-viajero class="subida-viajero absolute top-1/2 left-0">
      <span class="subida-bulto absolute rounded-[0.6rem] border border-line-strong bg-field"></span>
      <span data-pct class="absolute -top-5.5 left-1/2 -translate-x-1/2 rounded-full bg-panel px-1.5 text-[0.6875rem] font-semibold whitespace-nowrap text-muted tabular-nums">0%</span>
      <span class="subida-hoja relative flex flex-col gap-[3px] rounded-[3px] bg-white px-[5px] pt-[6px] shadow-[0_2px_6px_color-mix(in_oklab,var(--color-sombra)_35%,transparent)]">
        <i class="h-[2px] w-3/4 rounded-full bg-black/15"></i><i class="h-[2px] w-full rounded-full bg-black/12"></i><i class="h-[2px] w-full rounded-full bg-black/12"></i><i class="h-[2px] w-2/3 rounded-full bg-black/12"></i>
        <b class="${colorExt(ext)} mt-auto mb-[5px] self-start rounded-[2px] px-[3px] text-[0.4375rem] leading-[0.75rem] font-bold text-white">${esc(ext || 'DOC')}</b>
      </span>
    </span>
    <span data-burbujas class="absolute top-0 left-1/2"></span>`;
  label.append(capa);

  const viajero = capa.querySelector<HTMLElement>('[data-viajero]')!;
  const pct = capa.querySelector<HTMLElement>('[data-pct]')!;
  const relleno = capa.querySelector<HTMLElement>('[data-relleno]')!;
  const listo = capa.querySelector<HTMLElement>('[data-listo]')!;
  const carril = capa.querySelector<HTMLElement>('.subida-carril')!;
  const lento = !quieto();

  // Entrada: la miniatura cae dentro del campo
  if (lento) viajero.animate([{ opacity: 0, translate: '0 -60%', scale: '1.15' }, { opacity: 1, translate: '0 -50%', scale: '1' }], { duration: 320, easing: 'cubic-bezier(0.3, 1.3, 0.5, 1)' });

  // Avance simulado: a saltos irregulares, como una red real
  const inicio = performance.now();
  const ancho = () => capa.clientWidth - viajero.offsetWidth;
  await new Promise<void>((fin) => {
    const paso = () => {
      const t = Math.min(1, (performance.now() - inicio) / ms);
      const p = Math.round((1 - (1 - t) ** 1.6) * 100);
      pct.textContent = `${p}%`;
      capa.setAttribute('aria-valuenow', String(p));
      pct.className = pct.className.replace(/text-(muted|warn-fg|ok-fg)/, p >= 100 ? 'text-ok-fg' : p >= 70 ? 'text-warn-fg' : 'text-muted');
      viajero.style.left = `${(p / 100) * ancho()}px`;
      if (t < 1) setTimeout(paso, 70 + Math.random() * 90);
      else fin();
    };
    paso();
  });

  // Final: la miniatura entra al campo, el verde lo llena y queda "Listo"
  capa.setAttribute('aria-label', `${archivo.name} subido`);
  if (lento) {
    await espera(180);
    viajero.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.6' }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    await relleno.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 380, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' }).finished;
    listo.animate([{ opacity: 0, scale: '0.8' }, { opacity: 1, scale: '1' }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
    // Se encoge a una píldora chica al centro, con burbujitas que suben
    const w = capa.clientWidth;
    const final = Math.min(w, 112);
    const recorte = `inset(0 ${(w - final) / 2}px round 999px)`;
    carril.animate([{ clipPath: 'inset(0 0 round 0.5rem)' }, { clipPath: recorte }], { duration: 360, delay: 160, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' });
    burbujas(capa.querySelector<HTMLElement>('[data-burbujas]')!);
    await espera(1400);
    // La píldora se va y el campo reaparece con el nombre del archivo
    delete label.dataset.subiendo;
    for (const hijo of label.children) if (hijo !== capa) (hijo as HTMLElement).animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    await capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished;
  } else {
    relleno.style.scale = '1 1';
    listo.style.opacity = '1';
    await espera(900);
  }
  delete label.dataset.subiendo;
  capa.remove();
}

function burbujas(lugar: HTMLElement) {
  for (let i = 0; i < 4; i++) {
    const b = document.createElement('span');
    b.className = 'absolute size-1.5 rounded-full border border-ok';
    const x = (Math.random() - 0.5) * 34;
    lugar.append(b);
    b.animate(
      [
        { opacity: 0, transform: `translate(${x}px, 4px) scale(0.6)` },
        { opacity: 1, offset: 0.25 },
        { opacity: 0, transform: `translate(${x + (Math.random() - 0.5) * 12}px, -22px) scale(1)` },
      ],
      { duration: 900 + Math.random() * 400, delay: 350 + i * 140, easing: 'ease-out', fill: 'both' },
    );
  }
}
