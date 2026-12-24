/*
 * Indicadores que se deslizan (Motion): en cada grupo de filtros (Activos / Inactivos / Todos, estatus…), en el
 * selector de vista y en las pestañas dentro de una pantalla, la opción marcada lleva una pastilla de vidrio que,
 * al elegir otra, se desliza hasta ella con un resorte suave y un destello que la cruza.
 *
 * - Se aplica sola a todos los grupos: radios ocultos dentro de <label> (segmentos) y [role=tablist] con [role=tab].
 * - La pastilla copia el fondo, el filo o el subrayado que la opción marcada ya tenía: cada grupo conserva su diseño.
 * - Sin JavaScript (o si Motion no carga) se ve el estilo normal de la opción marcada.
 * - Con "reducir movimiento" la pastilla cambia de lugar sin desplazarse.
 * - No retrasa nada: la elección ocurre de inmediato y la pastilla la alcanza.
 * Estilos: global.css (.ind-grupo, .ind-pastilla). Valores: lib/movimiento.ts.
 */
import { cargarMotion, quieto, DURACION, CURVA, RESORTE } from './movimiento';

type Tipo = 'pastilla' | 'subrayado';
interface Grupo {
  cont: HTMLElement;
  items: () => HTMLElement[];
  marcado: () => HTMLElement | null;
  tipo: Tipo;
  pastilla: HTMLElement;
  brillo: HTMLElement;
  actual: HTMLElement | null;
  /** Color del subrayado (se lee antes de que la pastilla lo tome, porque después la opción ya no lo pinta) */
  color: string;
  rect?: { x: number; y: number; w: number; h: number } | undefined;
}

const grupos = new Map<HTMLElement, Grupo>();
const transparente = (c: string) => !c || c === 'transparent' || /rgba?\([^)]*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);

// ---------- Encontrar los grupos ----------
/** Grupo de segmentos de un radio: su <label> y las de sus hermanos con el mismo nombre */
function grupoDeRadio(input: HTMLInputElement) {
  const label = input.closest('label');
  const cont = label?.parentElement;
  if (!label || !cont || !input.name || !input.classList.contains('sr-only')) return null;
  const items = () => [...cont.children].filter((el): el is HTMLElement => el.tagName === 'LABEL' && !!el.querySelector(`input[type="radio"][name="${CSS.escape(input.name)}"]`));
  if (items().length < 2) return null;
  return { cont, items, marcado: () => items().find((l) => l.querySelector<HTMLInputElement>('input')?.checked) ?? null };
}
/** Grupo de pestañas */
function grupoDeTabs(lista: HTMLElement) {
  const items = () => [...lista.children].filter((el): el is HTMLElement => el.getAttribute('role') === 'tab');
  if (items().length < 2) return null;
  return { cont: lista, items, marcado: () => items().find((t) => t.getAttribute('aria-selected') === 'true') ?? null };
}

function preparar(g: ReturnType<typeof grupoDeRadio>) {
  if (!g || grupos.has(g.cont) || g.cont.hasAttribute('data-ind-no')) return grupos.get(g?.cont as HTMLElement);
  const m = g.marcado();
  if (!m || !m.getClientRects().length) return; // se intentará cuando se vea o se toque
  // La pastilla copia el aspecto que la opción marcada ya tiene
  const cs = getComputedStyle(m);
  const subrayado = parseFloat(cs.borderBottomWidth) >= 1.5 && !transparente(cs.borderBottomColor);
  const fondo = !transparente(cs.backgroundColor) || (cs.boxShadow && cs.boxShadow !== 'none');
  if (!subrayado && !fondo) return void g.cont.setAttribute('data-ind-no', ''); // no hay nada que deslizar
  const tipo: Tipo = subrayado ? 'subrayado' : 'pastilla';
  const pastilla = document.createElement('span');
  pastilla.className = 'ind-pastilla';
  pastilla.setAttribute('aria-hidden', 'true');
  const brillo = document.createElement('i');
  pastilla.append(brillo);
  pastilla.style.borderRadius = tipo === 'pastilla' ? cs.borderRadius : `${cs.borderTopLeftRadius} ${cs.borderTopRightRadius} 0 0`;
  if (tipo === 'pastilla') {
    pastilla.style.backgroundColor = cs.backgroundColor;
    pastilla.style.backgroundImage = 'linear-gradient(180deg, color-mix(in oklab, white 11%, transparent), transparent 60%)';
    pastilla.style.boxShadow = [cs.boxShadow !== 'none' ? cs.boxShadow : '', 'inset 0 1px 0 color-mix(in oklab, white 16%, transparent)', '0 2px 8px -3px color-mix(in oklab, var(--color-sombra) 55%, transparent)'].filter(Boolean).join(', ');
  }
  const grupo: Grupo = { ...g, tipo, pastilla, brillo, actual: null, color: cs.borderBottomColor };
  if (tipo === 'subrayado') pintarSubrayado(grupo);
  g.cont.classList.add('ind-grupo');
  for (const it of g.items()) it.classList.add('ind-item');
  g.cont.prepend(pastilla);
  grupos.set(g.cont, grupo);
  colocar(grupo, false);
  // Si cambia de tamaño (otra pantalla, se abre su panel, se envuelve en dos renglones…), se acomoda sin animar
  new ResizeObserver(() => colocar(grupo, false)).observe(g.cont);
  return grupo;
}

/** Subrayado: la línea del color de la pestaña y, arriba, un brillo de vidrio que se desvanece */
function pintarSubrayado(g: Grupo) {
  const color = g.color;
  g.pastilla.style.borderBottom = `2px solid ${color}`;
  g.pastilla.style.backgroundImage = `linear-gradient(0deg, color-mix(in oklab, ${color} 14%, transparent), transparent 75%)`;
}

// ---------- Mover la pastilla ----------
function colocar(g: Grupo, animar: boolean) {
  const m = g.marcado();
  if (!m || !m.getClientRects().length) {
    g.pastilla.style.opacity = '0';
    g.actual = null;
    g.rect = undefined;
    return;
  }
  for (const it of g.items()) it.classList.add('ind-item'); // opciones que la pantalla haya vuelto a pintar
  const r = { x: m.offsetLeft, y: m.offsetTop, w: m.offsetWidth, h: m.offsetHeight };
  const antes = g.rect;
  const cambio = !antes || antes.x !== r.x || antes.y !== r.y || antes.w !== r.w || antes.h !== r.h;
  Object.assign(g.pastilla.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, opacity: '1' });
  const venia = g.actual;
  g.actual = m;
  g.rect = r;
  if (!animar || !antes || !cambio || !venia || venia === m || quieto()) return;
  cargarMotion().then((mo) => {
    if (!mo) return;
    const dx = antes.x - r.x;
    const dy = antes.y - r.y;
    const sx = antes.w / r.w;
    const sy = antes.h / r.h;
    mo.animate(g.pastilla, { transform: [`translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, 'translate(0px, 0px) scale(1, 1)'] }, RESORTE.desliza);
    mo.animate(g.brillo, { opacity: [0, 0.9, 0], transform: [`translateX(${dx > 0 ? 60 : -60}%)`, `translateX(${dx > 0 ? -60 : 60}%)`] }, { duration: DURACION.brillo, ease: CURVA.salida });
  });
}

// ---------- Cuándo ----------
/** Prepara el grupo de lo que se va a tocar (antes de que cambie, para poder animar desde la opción anterior) */
function prepararDesde(el: Element | null) {
  const radio = el?.closest('label')?.querySelector<HTMLInputElement>('input[type="radio"]');
  if (radio) preparar(grupoDeRadio(radio));
  const lista = el?.closest<HTMLElement>('[role="tablist"]');
  if (lista) preparar(grupoDeTabs(lista) as ReturnType<typeof grupoDeRadio>);
}
/** Después de un clic, tecla o cambio: cada pastilla alcanza a su opción marcada */
const sincronizar = () =>
  requestAnimationFrame(() => {
    for (const [cont, g] of grupos) {
      if (!cont.isConnected) grupos.delete(cont);
      else if (g.marcado() !== g.actual) colocar(g, true);
    }
  });

addEventListener('pointerdown', (e) => prepararDesde(e.target as Element), { capture: true, passive: true });
addEventListener('keydown', (e) => prepararDesde(e.target as Element), { capture: true, passive: true });
for (const t of ['click', 'change', 'keyup'] as const) addEventListener(t, sincronizar, { capture: false, passive: true });

/** Todos los grupos que ya están en la pantalla */
function prepararTodos() {
  const vistos = new Set<HTMLElement>();
  for (const r of document.querySelectorAll<HTMLInputElement>('label > input[type="radio"].sr-only, label input[type="radio"].sr-only')) {
    const g = grupoDeRadio(r);
    if (g && !vistos.has(g.cont)) (vistos.add(g.cont), preparar(g));
  }
  for (const l of document.querySelectorAll<HTMLElement>('[role="tablist"]')) preparar(grupoDeTabs(l) as ReturnType<typeof grupoDeRadio>);
}
// Al terminar de cargar (las pantallas marcan sus filtros guardados en sus scripts)
if (document.readyState === 'complete') prepararTodos();
else addEventListener('load', prepararTodos, { once: true });
