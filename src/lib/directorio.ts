/** Utilidades compartidas por las pantallas del Directorio (Clientes y Contrapartes). */
import { q, qa, animar } from './ui';

export interface Cuenta {
  banco: string;
  clabe: string;
  /** A nombre de quién está (p. ej. "EFEVOO PAY SAPI") */
  titular?: string;
  /** Saldo de la cuenta según el sistema (no se edita a mano) */
  saldo?: number;
  /** Con esto se identifica la cuenta al dispersar (en NORIA: Alias) */
  alias?: string;
  /** false = Inactiva */
  activa?: boolean;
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
export const formatoClabe = (c: string) => c.replace(/(\d{3})(\d{3})(\d{11})(\d)/, '$1 $2 $3 $4');

/** Crear, editar, desactivar y eliminar: solo aprobación y admins (el rol está en <html data-rol>, ver Layout). */
export const puedeAdministrar = () => document.documentElement.dataset.rol !== 'ejecutivo';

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
export function avisar(msg: string) {
  const aviso = q('[data-aviso]');
  aviso.textContent = msg;
  aviso.hidden = false;
  animar(aviso, 'animate-toast');
  clearTimeout(avisoTimer);
  avisoTimer = window.setTimeout(() => (aviso.hidden = true), 2600);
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

// ---------- Formulario: errores y cuentas bancarias ----------
export function formulario(form: HTMLFormElement) {
  const campo = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const lista = q('[data-cuentas-form]', form);
  const tpl = q<HTMLTemplateElement>('#tpl-cuenta');
  let primero: HTMLElement | null = null;

  function agregarCuenta(banco = '', clabe = '') {
    const li = tpl.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
    q<HTMLInputElement>('[name="banco"]', li).value = banco;
    q<HTMLInputElement>('input', li).value = clabe;
    q('[data-quitar-cuenta]', li).addEventListener('click', () => li.remove());
    lista.append(li);
    return li;
  }
  q('[data-agregar-cuenta]', form).addEventListener('click', () => q<HTMLInputElement>('[name="banco"]', agregarCuenta()).focus());

  const csf = form.elements.namedItem('csf') as HTMLInputElement | null;
  csf?.addEventListener('change', () => {
    q('[data-csf-nombre]', form).textContent = csf.files?.[0]?.name ?? 'Subir PDF (opcional)';
  });

  // Al corregir un campo se quita su error
  form.addEventListener('input', (e) => {
    const el = e.target as HTMLElement;
    const n = el.getAttribute('name');
    if (!n || !el.hasAttribute('aria-invalid')) return;
    el.removeAttribute('aria-invalid');
    const err = form.querySelector<HTMLElement>(`[data-error-de="${n}"]`);
    if (err) err.hidden = true;
  });

  return {
    campo,
    agregarCuenta,
    limpiar() {
      form.reset();
      primero = null;
      lista.replaceChildren();
      for (const e of qa('[data-error-de]', form)) e.hidden = true;
      for (const i of qa('[aria-invalid]', form)) i.removeAttribute('aria-invalid');
      if (csf) q('[data-csf-nombre]', form).textContent = 'Subir PDF (opcional)';
    },
    /** Muestra el error de un campo; el primero con error recibe el foco al final. */
    marcar(nombre: string, msg: string, el: HTMLElement) {
      const e = q(`[data-error-de="${nombre}"]`, form);
      e.textContent = msg;
      e.hidden = false;
      el.setAttribute('aria-invalid', 'true');
      primero ??= el;
    },
    /** Lee las cuentas; las filas vacías se ignoran. Si una CLABE ya existía, conserva su titular y saldo. */
    leerCuentas(previas: Cuenta[] = []): Cuenta[] {
      const cuentas: Cuenta[] = [];
      for (const li of qa('li', lista)) {
        const banco = q<HTMLInputElement>('[name="banco"]', li);
        const clabe = q<HTMLInputElement>('[name="clabe"]', li);
        const num = digitos(clabe.value);
        if (!banco.value && !num) continue;
        if (!banco.value.trim()) this.marcar('cuentas', 'Escribe el banco de cada cuenta.', banco);
        else if (num.length !== 18) this.marcar('cuentas', 'La CLABE debe tener 18 dígitos.', clabe);
        else cuentas.push({ banco: banco.value.trim(), clabe: num });
      }
      return cuentas.map((cu) => ({ ...previas.find((p) => p.clabe === cu.clabe), ...cu }));
    },
    leerContacto(): Contacto | undefined {
      const ct = { nombre: campo('contactoNombre').value.trim(), email: campo('email').value.trim(), telefono: campo('telefono').value.trim() };
      return ct.nombre || ct.email || ct.telefono ? ct : undefined;
    },
    llenarContacto(ct?: Contacto) {
      campo('contactoNombre').value = ct?.nombre ?? '';
      campo('email').value = ct?.email ?? '';
      campo('telefono').value = ct?.telefono ?? '';
    },
    /** Revisa el correo; devuelve true si hubo errores y enfoca el primero. */
    hayErrores() {
      const email = campo('email');
      if (email.value.trim() && !email.checkValidity()) this.marcar('email', 'Revisa el correo.', email);
      if (!primero) return false;
      primero.focus();
      animar(q('[type="submit"]', form), 'animate-shake');
      primero = null;
      return true;
    },
  };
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
  chip.innerHTML = `<span aria-hidden="true" class="size-1.5 rounded-full ${activo ? 'bg-ok shadow-[0_0_6px] shadow-ok' : 'bg-line-strong'}"></span>`;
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
    });
  }
  return () => vista;
}

/** Estatus de un registro, el mismo en tarjetas y kanban. */
export type Estatus = 'movimientos' | 'sin' | 'inactivo';
export const estatusInfo: Record<Estatus, { nombre: string; punto: string; chip: string }> = {
  movimientos: { nombre: 'Con movimientos', punto: 'text-ok', chip: 'bg-ok/10 text-ok-fg' },
  sin: { nombre: 'Sin movimientos', punto: 'text-warn', chip: 'bg-warn/10 text-warn-fg' },
  inactivo: { nombre: 'Inactivo', punto: 'text-line-strong', chip: 'bg-white/5 text-muted' },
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
  contacto?: Contacto;
  /** empresa/grupo/representante, con su ícono */
  empresa?: { texto: string; icono: 'building' | 'user' };
  /** monto principal que se muestra al pie */
  monto?: [string, number];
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
        `<button type="button" data-ver class="flex h-full w-full cursor-pointer flex-col gap-3 rounded-xl border border-line-soft bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_8px_30px_-12px] hover:shadow-brand/40 focus-visible:outline-2 focus-visible:outline-brand-ring motion-reduce:hover:translate-y-0 ${o.estatus === 'inactivo' ? 'opacity-60' : ''}">` +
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
      col.className = 'flex w-[17rem] shrink-0 flex-col rounded-xl bg-white/[0.02] ring-1 ring-line-soft sm:w-auto sm:min-w-[14rem] sm:flex-1 escritorio:max-h-full escritorio:min-h-0';
      col.innerHTML =
        `<h3 class="m-0 flex items-center gap-2 border-t-2 px-3.5 pt-3 pb-2.5 text-xs font-semibold text-fg-2 rounded-t-xl ${estatusInfo[e].punto} border-current"><span class="text-fg-2"></span><span class="ml-auto rounded-full bg-white/5 px-2 font-normal text-muted tabular-nums"></span></h3>` +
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
