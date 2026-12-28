/** Utilidades compartidas por las pantallas del Directorio (Clientes y Contrapartes). */
import { q, qa, animar } from './ui';
import { aparecer, desaparecer, DURACION, DISTANCIA } from './movimiento';

export interface Cuenta {
  banco: string;
  clabe: string;
  /** Cuándo se dio de alta (AAAA-MM-DD); la pone directorioDatos al guardar */
  alta?: string | undefined;
  /** A nombre de quién está (p. ej. "PAGOEFE SAPI") */
  titular?: string | undefined;
  /** Saldo de la cuenta según el sistema (no se edita a mano) */
  saldo?: number;
  /** Con esto se identifica la cuenta al dispersar (en NORIA: Alias) */
  alias?: string | undefined;
  /** false = Inactiva */
  activa?: boolean | undefined;
  moneda?: 'MXN' | 'USD';
  /** Límites de ingresos (opcionales): por operación, acumulado del mes y del año */
  limites?: { operacion?: number; mensual?: number; anual?: number };
  /** Datos bancarios internacionales */
  internacional?: { swift?: string; aba?: string; iban?: string; bancoIntermediario?: string };
}
const mxn = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
export interface Contacto {
  nombre: string;
  email: string;
  telefono: string;
}

export const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const digitos = (s: string) => s.replace(/\D/g, '');
/** RFC de empresa (12) o persona física (13). */
export const RFC_VALIDO = /^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/;
export const PARECE_RFC = /^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{0,3}$/i;
/** CLABE en grupos de 4, como en NORIA: 0145 8065 5101 4689 07 */
export const formatoClabe = (c: string) => c.replace(/\s/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');

/** Crear, editar, desactivar y eliminar: solo aprobación y admins (el rol está en <html data-rol>, ver Layout). */
export const puedeAdministrar = () => document.documentElement.dataset.rol !== 'ejecutivo';

/**
 * Pantallas y formularios de edición del Directorio: el aprobador y el admin editan; el ejecutivo ve la misma
 * información en solo consulta. Aquí se bloquean los campos (también los que se pintan después) y se muestra el
 * aviso; qué botones se ocultan (Guardar, Agregar, Quitar, Subir…) está en global.css, bajo [data-solo-lectura].
 */
export function soloConsulta(raiz: HTMLElement, aviso?: HTMLElement | null) {
  raiz.dataset.soloLectura = '';
  if (aviso) {
    const p = document.createElement('p');
    p.className = 'm-0 hidden items-center gap-1.5 text-xs text-muted in-data-[rol=ejecutivo]:flex';
    p.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Solo consulta: para cambiar algo, pídeselo a un aprobador o a un admin.';
    aviso.after(p);
    aviso.classList.add('in-data-[rol=ejecutivo]:hidden');
  }
  const campos = () => raiz.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea');
  const esTexto = (el: Element) => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !['checkbox', 'radio', 'range', 'color', 'file'].includes(el.type));
  function aplicar() {
    const consulta = !puedeAdministrar();
    for (const el of campos()) {
      // Los buscadores y lo marcado con data-libre (filtros, calculadoras) siguen sirviendo
      if (el.type === 'search' || el.type === 'file' || el.closest('[data-libre]')) continue;
      if (consulta) {
        if (esTexto(el)) {
          if (!(el as HTMLInputElement).readOnly) el.dataset.bloqueado = 'ro';
          (el as HTMLInputElement).readOnly = true;
        } else {
          if (!el.disabled) el.dataset.bloqueado = 'dis';
          el.disabled = true;
        }
      } else if (el.dataset.bloqueado) {
        if (el.dataset.bloqueado === 'ro') (el as HTMLInputElement).readOnly = false;
        else el.disabled = false;
        delete el.dataset.bloqueado;
      }
    }
  }
  aplicar();
  new MutationObserver(() => !puedeAdministrar() && aplicar()).observe(raiz, { childList: true, subtree: true });
  document.addEventListener('flujo:rol', aplicar);
}

/** ¿Coincide el texto buscado con alguno de los campos (o con el teléfono, por dígitos)? */
export function coincide(texto: string, campos: (string | undefined)[], telefono?: string) {
  if (!texto) return true;
  const t = normalizar(texto);
  if (campos.some((x) => x && normalizar(x).includes(t))) return true;
  const d = digitos(texto);
  return d.length >= 4 && !!telefono && digitos(telefono).includes(d);
}

// ---------- Aviso flotante ([data-aviso]) ----------
let avisoTimer: number | undefined;
let cancelarSalida: (() => void) | undefined;
export function avisar(msg: string) {
  const aviso = q('[data-aviso]');
  cancelarSalida?.(); // si se estaba yendo, regresa completo
  aviso.textContent = msg;
  aviso.hidden = false;
  // Como popover queda encima de cualquier ficha o ventana abierta; se vuelve a abrir para pasar al frente
  if (aviso.popover) {
    if (aviso.matches(':popover-open')) aviso.hidePopover();
    aviso.showPopover();
  }
  animar(aviso, 'animate-toast');
  clearTimeout(avisoTimer);
  // Se va desvaneciéndose y bajando un poco (Motion, lib/movimiento.ts) en lugar de desaparecer de golpe
  avisoTimer = window.setTimeout(() => {
    aviso.classList.remove('animate-toast'); // su entrada (CSS) ya terminó; así no tapa la salida
    cancelarSalida = desaparecer(aviso, () => {
      aviso.hidden = true;
      if (aviso.popover) aviso.hidePopover();
    });
  }, 2600);
}

export async function copiar(texto: string, que: string) {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(`${que} copiado: ${texto}`);
  } catch {
    avisar('No se pudo copiar');
  }
}

// ---------- Drawers: se cierran con la X, "Cancelar" o clic fuera ----------
export function cerrables(...dialogos: HTMLDialogElement[]) {
  for (const d of dialogos) {
    d.addEventListener('click', (e) => {
      if (e.target === d || (e.target as HTMLElement).closest('[data-cerrar]')) d.close();
    });
  }
}

// ---------- "/" lleva a la búsqueda; Esc la limpia ----------
export function atajosBusqueda(buscar: HTMLInputElement, alCambiar: () => void) {
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key !== '/' || e.metaKey || e.ctrlKey || t.closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    buscar.focus();
    buscar.select();
  });
  buscar.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && buscar.value) {
      e.preventDefault();
      buscar.value = '';
      alCambiar();
    }
  });
  buscar.addEventListener('input', alCambiar);
}

// ---------- Ficha: contacto y cuentas ----------
export function llenarContacto(ct: Contacto | undefined) {
  q('[data-f-contacto]').hidden = !ct;
  q('[data-f-sin-contacto]').hidden = !!ct;
  if (!ct) return;
  const nombre = q('[data-f-contacto-nombre]');
  nombre.textContent = ct.nombre;
  nombre.hidden = !ct.nombre;
  const mail = q<HTMLAnchorElement>('[data-f-email]');
  mail.hidden = !ct.email;
  mail.href = `mailto:${ct.email}`;
  q('span', mail).textContent = ct.email;
  const tel = q<HTMLAnchorElement>('[data-f-tel]');
  tel.hidden = !ct.telefono;
  tel.href = `tel:${digitos(ct.telefono)}`;
  q('span', tel).textContent = ct.telefono;
}

export function llenarCuentas(cuentas: Cuenta[]) {
  q('[data-f-cuentas]').replaceChildren(
    ...cuentas.map((cu) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-3 rounded-lg border border-line bg-well px-3 py-2';
      const info = document.createElement('span');
      info.className = 'min-w-0';
      info.innerHTML = '<span class="block text-[0.8125rem] font-semibold"></span><span class="block font-mono text-xs text-muted"></span>';
      info.children[0].textContent = cu.titular ? `${cu.banco} · ${cu.titular}` : cu.banco;
      info.children[1].textContent = formatoClabe(cu.clabe);
      if (cu.saldo != null) {
        const saldo = document.createElement('span');
        saldo.className = 'ml-auto shrink-0 text-xs font-semibold tabular-nums text-fg-2';
        saldo.textContent = mxn(cu.saldo);
        li.append(info, saldo);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shrink-0 cursor-pointer rounded-md border border-line-strong px-2 py-1 text-[0.6875rem] font-medium text-fg-2 hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring';
      b.textContent = 'Copiar CLABE';
      b.addEventListener('click', () => copiar(cu.clabe, 'CLABE'));
      li.append(...(li.firstChild ? [] : [info]), b);
      return li;
    }),
  );
  q('[data-f-cuentas-total]').textContent = cuentas.length ? String(cuentas.length) : '';
  q('[data-f-sin-cuentas]').hidden = !!cuentas.length;
}

/** Pone código, RFC y estado en la cabecera de la ficha. */
export function llenarCabecera(nombre: string, codigo: string, rfc: string, activo: boolean, femenino = false) {
  q('[data-f-nombre]').textContent = nombre;
  const est = q('[data-f-estado]');
  est.textContent = (activo ? 'Activo' : 'Inactivo').replace(/o$/, femenino ? 'a' : 'o');
  est.className = `rounded-full border px-2 text-[0.6875rem] leading-5 font-semibold ${activo ? 'border-ok/50 bg-ok-bg text-ok-fg' : 'border-line-strong bg-chip text-muted'}`;
  const cod = q('[data-f-codigo]');
  cod.textContent = codigo;
  cod.setAttribute('aria-label', `Copiar código ${codigo}`);
  const r = q('[data-f-rfc]');
  r.textContent = rfc;
  r.setAttribute('aria-label', `Copiar RFC ${rfc}`);
}

// ---------- Celdas compartidas de las listas ----------
/** Celda "Cuentas": hasta dos bancos (con titular) y "+N más", como en NORIA. */
export function celdaCuentas(td: HTMLElement, cuentas: Cuenta[]) {
  td.replaceChildren();
  if (!cuentas.length) {
    td.textContent = 'Sin cuentas';
    td.classList.add('text-muted');
    return;
  }
  for (const cu of cuentas.slice(0, 2)) {
    const linea = document.createElement('span');
    linea.className = 'block truncate';
    linea.textContent = cu.titular ? `${cu.banco} (${cu.titular})` : cu.banco;
    td.append(linea);
  }
  if (cuentas.length > 2) {
    const mas = document.createElement('span');
    mas.className = 'block text-muted';
    mas.textContent = `+${cuentas.length - 2} más`;
    td.append(mas);
  }
  td.title = cuentas.map((cu) => (cu.titular ? `${cu.banco} (${cu.titular})` : cu.banco)).join('\n');
}

/** Celda "Estado": punto verde Activo/Activa o gris Inactivo/Inactiva. */
export function celdaEstado(td: HTMLElement, activo: boolean, femenino = false) {
  const chip = document.createElement('span');
  chip.className = `inline-flex items-center gap-1.5 align-middle text-xs whitespace-nowrap ${activo ? 'text-fg-2' : 'text-muted'}`;
  chip.innerHTML = `<span aria-hidden="true" class="size-1.5 rounded-full ${activo ? 'bg-ok' : 'bg-line-strong'}"></span>`;
  chip.append((activo ? 'Activo' : 'Inactivo').replace(/o$/, femenino ? 'a' : 'o'));
  td.replaceChildren(chip);
}

/** Lo que se muestra del contacto bajo el nombre: correo, teléfono o nombre. */
export const contactoCorto = (ct?: Contacto) => ct?.email || ct?.telefono || ct?.nombre || '';

// ---------- Vistas de la lista: lista, tarjetas o kanban ----------
export type Vista = 'lista' | 'tarjetas' | 'kanban';
const CLAVE_VISTA = 'flujo:vista-directorio';

/**
 * Conecta el selector de vista (radios name="vista") con la caja [data-lista].
 * La vista favorita se recuerda y es la misma en todas las pestañas del Directorio.
 * Devuelve una función que dice la vista actual.
 */
export function selectorVista(alCambiar: () => void, clave = CLAVE_VISTA) {
  const caja = q('[data-lista]');
  const guardada = localStorage.getItem(clave);
  let vista: Vista = guardada === 'tarjetas' || guardada === 'kanban' ? guardada : 'lista';
  caja.dataset.vista = vista;
  for (const r of qa<HTMLInputElement>('input[name="vista"]')) {
    r.checked = r.value === vista;
    r.addEventListener('change', () => {
      vista = r.value as Vista;
      caja.dataset.vista = vista;
      localStorage.setItem(clave, vista);
      alCambiar();
      // La misma información cambia de forma: el contenido de la lista aparece con un fundido (no fila por fila)
      aparecer([...caja.children].filter((c) => (c as HTMLElement).getClientRects().length) as HTMLElement[], { y: DISTANCIA.vista, escala: 0.985, duracion: DURACION.vista });
    });
  }
  return () => vista;
}

/** Estatus de un registro, el mismo en tarjetas y kanban. */
export type Estatus = 'movimientos' | 'sin' | 'inactivo';
export const estatusInfo: Record<Estatus, { nombre: string; punto: string; chip: string }> = {
  movimientos: { nombre: 'Con movimientos', punto: 'text-ok', chip: 'bg-ok/10 text-ok-fg' },
  sin: { nombre: 'Sin movimientos', punto: 'text-warn', chip: 'bg-warn/10 text-warn-fg' },
  inactivo: { nombre: 'Inactivo', punto: 'text-line-strong', chip: 'bg-tinte/5 text-muted' },
};
const nombreEstatus = (e: Estatus, femenino = false) => (e === 'inactivo' && femenino ? 'Inactiva' : estatusInfo[e].nombre);

const svg = (d: string, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-3.5 shrink-0 ${extra}">${d}</svg>`;
const ICONO = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  building: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  dinero: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
};

// "Logotipo": iniciales del nombre sobre un tono suave que siempre es el mismo para el mismo nombre.
const RELLENO = new Set(['S', 'A', 'DE', 'C', 'V', 'SA', 'CV', 'SC', 'S.A.', 'C.V.', 'LA', 'EL', 'LOS', 'LAS', 'Y', 'DEL']);
const TONOS = ['bg-brand/15 text-brand-soft', 'bg-ok/15 text-ok-fg', 'bg-warn/15 text-warn-fg', 'bg-sky/15 text-sky-fg', 'bg-violet-line/20 text-violet-fg', 'bg-danger/12 text-danger-fg'];
function logo(nombre: string, tam = 'size-10 text-sm') {
  const palabras = nombre.replace(/[.,]/g, ' ').split(/\s+/).filter((w) => w && !RELLENO.has(w.toUpperCase()));
  const ini = (palabras.length > 1 ? palabras[0][0] + palabras[1][0] : (palabras[0] ?? '?').slice(0, 2)).toUpperCase();
  let h = 0;
  for (const ch of nombre) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span aria-hidden="true" class="grid ${tam} shrink-0 place-items-center rounded-xl font-semibold ${TONOS[h % TONOS.length]}">${ini}</span>`;
}

export interface DatosTarjeta {
  codigo: string;
  nombre: string;
  estatus: Estatus;
  femenino?: boolean;
  /** correo o teléfono */
  contacto?: Contacto | undefined;
  /** empresa/grupo/representante, con su ícono */
  empresa?: { texto: string; icono: 'building' | 'user' } | undefined;
  /** monto principal que se muestra al pie */
  monto?: [string, number] | undefined;
}

/** Vista de tarjetas: logotipo, nombre, contacto, empresa y estatus. */
export function pintarTarjetas(cont: HTMLElement, items: DatosTarjeta[]) {
  cont.replaceChildren(
    ...items.map((o) => {
      const li = document.createElement('li');
      li.dataset.codigo = o.codigo;
      li.className = 'min-w-0';
      const ct = o.contacto?.email || o.contacto?.telefono;
      li.innerHTML =
        `<button type="button" data-ver class="flex h-full w-full cursor-pointer flex-col gap-3 rounded-xl border border-line-soft bg-panel p-4 text-left transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand-ring motion-reduce:hover:translate-y-0 ${o.estatus === 'inactivo' ? 'opacity-60' : ''}">` +
        `<span class="flex items-center gap-3">${logo(o.nombre)}<span class="min-w-0"><span data-n class="line-clamp-2 text-sm leading-snug font-semibold text-fg"></span><span data-c class="block font-mono text-[0.6875rem] text-muted"></span></span></span>` +
        `<span class="flex flex-col gap-1.5 text-xs text-fg-2">` +
        `<span class="flex min-w-0 items-center gap-2">${svg(o.contacto?.email ? ICONO.mail : ICONO.phone, 'text-muted')}<span data-ct class="truncate"></span></span>` +
        (o.empresa ? `<span class="flex min-w-0 items-center gap-2">${svg(ICONO[o.empresa.icono], 'text-muted')}<span data-e class="truncate"></span></span>` : '') +
        (o.monto && o.monto[1] ? `<span class="flex min-w-0 items-center gap-2">${svg(ICONO.dinero, 'text-muted')}<span class="truncate"><span data-ml class="text-muted"></span> <span data-m class="font-medium text-fg tabular-nums"></span></span></span>` : '') +
        `</span>` +
        `<span class="mt-auto flex border-t border-line-soft pt-3"><span data-s class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap ${estatusInfo[o.estatus].chip}"><span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span></span></span>` +
        `</button>`;
      q('[data-n]', li).textContent = o.nombre;
      q('[data-c]', li).textContent = o.codigo;
      const ctEl = q('[data-ct]', li);
      ctEl.textContent = ct || 'Sin contacto';
      if (!ct) ctEl.classList.add('text-muted');
      if (o.empresa) q('[data-e]', li).textContent = o.empresa.texto;
      q('[data-s]', li).append(nombreEstatus(o.estatus, o.femenino));
      if (o.monto && o.monto[1]) {
        q('[data-ml]', li).textContent = o.monto[0];
        q('[data-m]', li).textContent = mxn(o.monto[1]);
      }
      q('button', li).setAttribute('aria-label', `Ver ficha de ${o.nombre}`);
      return li;
    }),
  );
}

/** Vista kanban: una columna por estatus, con tarjetas cortas. */
export function pintarKanban(cont: HTMLElement, items: DatosTarjeta[]) {
  cont.replaceChildren(
    ...(Object.keys(estatusInfo) as Estatus[]).map((e) => {
      const deEste = items.filter((o) => o.estatus === e);
      const col = document.createElement('section');
      col.className = 'flex min-w-0 flex-col rounded-xl bg-tinte/[0.02] ring-1 ring-line-soft escritorio:max-h-full escritorio:min-h-0';
      col.innerHTML =
        `<h3 class="m-0 flex items-center gap-2 border-t-2 px-3.5 pt-3 pb-2.5 text-xs font-semibold text-fg-2 rounded-t-xl ${estatusInfo[e].punto} border-current"><span class="text-fg-2"></span><span class="ml-auto rounded-full bg-tinte/5 px-2 font-normal text-muted tabular-nums"></span></h3>` +
        '<ul class="m-0 flex list-none flex-col gap-2 p-2 pt-0 escritorio:min-h-0 escritorio:overflow-y-auto"></ul>';
      const [t, n] = q('h3', col).children as unknown as HTMLElement[];
      t.textContent = e === 'inactivo' ? (items[0]?.femenino ? 'Inactivas' : 'Inactivos') : estatusInfo[e].nombre;
      n.textContent = String(deEste.length);
      const ul = q('ul', col);
      if (!deEste.length) ul.innerHTML = '<li class="rounded-lg border border-dashed border-line-soft px-3 py-4 text-center text-xs text-muted">Nada por aquí</li>';
      for (const o of deEste) {
        const li = document.createElement('li');
        li.dataset.codigo = o.codigo;
        li.innerHTML =
          `<button type="button" data-ver class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-line-soft bg-panel px-3 py-2.5 text-left transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand-ring">${logo(o.nombre, 'size-8 text-[0.6875rem]')}` +
          '<span class="min-w-0 flex-1"><span data-n class="block truncate text-[0.8125rem] font-semibold text-fg"></span><span data-d class="block truncate text-[0.6875rem] text-muted"></span></span></button>';
        q('[data-n]', li).textContent = o.nombre;
        q('[data-d]', li).textContent = o.monto && o.monto[1] ? `${o.monto[0]} ${mxn(o.monto[1])}` : (o.empresa?.texto ?? o.codigo);
        q('button', li).setAttribute('aria-label', `Ver ficha de ${o.nombre}`);
        ul.append(li);
      }
      return col;
    }),
  );
}
