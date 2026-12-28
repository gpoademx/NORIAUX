/**
 * Plan de comisiones de un cliente con un comisionista (en NORIA: "Estrategias y factura inicial").
 * Por cada estrategia, cuánto cobra la empresa y cuánto el comisionista, y sobre qué base.
 * Se guarda en el vínculo cliente ↔ comisionista. Se abre la misma ventana (components/directorio/PlanComisiones.astro)
 * desde Editar cliente y desde Editar comisionista, en Comisiones y cargos.
 */
import { catalogoEstrategias } from '../data/estrategias';
import type { BasePlan, CobroPlan, EstrategiaPlan, PlanComision } from '../data/clientes';
import { disponible, leerCatalogo } from './catalogo';
import { avisar, puedeAdministrar, soloConsulta } from './directorio';
import { esc } from './listaTesoreria';
import { leerAsistente } from './configuracion';
import { diferencias, proponerPlan } from './planAsistente';
import { q, qa } from './ui';
import { grupoSegmentos, segmento } from '../components/directorio/estilos';

const bases: BasePlan[] = ['Total', 'Subtotal', 'Monto específico'];
const cobro = (): CobroPlan => ({ pct: 0, base: 'Total' });
/** Plan nuevo: la factura inicial es obligatoria (regla TC-CP-151) */
export const planVacio = (): PlanComision => ({
  factura: { empresa: { aplica: true, cobra: 'porcentaje', ...cobro() }, comisionista: { aplica: false, ...cobro() } },
  estrategias: [],
});

/** Texto corto del plan para la pastilla del esquema; undefined = todavía no tiene plan */
export function resumenPlan(p: PlanComision | undefined): string | undefined {
  const n = p?.estrategias.length ?? 0;
  if (n) return `${n} ${n === 1 ? 'estrategia' : 'estrategias'}`;
  return p?.factura.empresa.aplica || p?.factura.comisionista.aplica ? 'Factura inicial' : undefined;
}

/** Botón que abre el plan, en la pastilla del esquema. `bloqueado`: por qué todavía no se puede */
export function botonPlan(d: { codigo: string; nombre: string }, plan: PlanComision | undefined, bloqueado = '') {
  const r = resumenPlan(plan);
  const texto = r ? `Plan<span class="max-lg:hidden"> · ${r}</span>` : puedeAdministrar() ? '<span class="max-lg:hidden">Configurar plan</span><span class="lg:hidden">Sin plan</span>' : 'Sin plan';
  return `<button type="button" data-plan="${esc(d.codigo)}" ${bloqueado ? `disabled title="${esc(bloqueado)}"` : ''} aria-label="Plan de comisiones con ${esc(d.nombre)}: ${r ?? 'sin plan'}" class="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring disabled:cursor-not-allowed disabled:opacity-50 ${r ? 'border-brand/50 bg-brand/10 text-brand-soft' : 'border-warn/50 bg-warn/10 text-warn-fg'}">${texto}</button>`;
}

// ---------- Estrategias del catálogo (con sus cambios de nombre, las nuevas y sin las inactivas) ----------
function estrategiasDisponibles() {
  const c = leerCatalogo();
  return [
    ...[...catalogoEstrategias].sort((a, b) => a.orden - b.orden).map((e) => ({ k: e.slug, label: c.ediciones[e.slug]?.label ?? e.label })),
    ...c.nuevas.map((n) => ({ k: n.slug, label: n.label })),
  ].filter((e) => disponible(e.k, c));
}
/** Sobrenómina siempre se calcula sobre un monto específico (igual que en la orden) */
const baseFija = (k: string) => catalogoEstrategias.find((e) => e.slug === k)?.baseFija as BasePlan | undefined;

interface Abrir {
  cliente: string;
  comisionista: string;
  plan: PlanComision | undefined;
  /** Cliente o comisionista en alta: el plan queda listo y se guarda junto con él */
  pendiente?: 'cliente' | 'comisionista' | undefined;
  guardar: (p: PlanComision) => void;
}

const campoNum = 'h-10 w-full rounded-lg border border-line-strong bg-field pr-8 pl-3 text-sm text-fg tabular-nums outline-none transition focus:border-brand-ring focus:ring-3 focus:ring-brand-ring/25 disabled:opacity-50';
const etiqueta = 'mb-1 block text-xs text-muted';
const quitar = 'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-danger/10 hover:text-danger-fg focus-visible:outline-2 focus-visible:outline-brand-ring';
const basura = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const caja = 'rounded-xl border border-line bg-well px-4 py-3';

/** Porcentaje; `ruta` dice qué dato del plan cambia */
const porcentaje = (ruta: string, titulo: string, v: number, de: string) =>
  `<label class="block w-32"><span class="${etiqueta}">${titulo}</span><span class="relative block"><input type="number" min="0" max="100" step="0.01" inputmode="decimal" data-pct="${ruta}" value="${v || ''}" placeholder="0.00" aria-label="${esc(`${titulo} (%) · ${de}`)}" class="${campoNum}" /><span aria-hidden="true" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted">%</span></span></label>`;
const opciones = (ruta: string, tipo: string, titulo: string, lista: [string, string][], actual: string, de: string, fijo = false) =>
  `<fieldset class="m-0 min-w-0 border-0 p-0" ${fijo ? 'title="Esta estrategia siempre se calcula sobre un monto específico"' : ''}><legend class="${etiqueta} p-0">${titulo}<span class="sr-only"> · ${esc(de)}</span></legend><span class="${grupoSegmentos}">${lista
    .map(([v, t]) => `<label class="${segmento} has-disabled:cursor-not-allowed ${fijo && v !== actual ? 'opacity-40' : ''}"><input type="radio" name="plan-${tipo}-${ruta}" data-${tipo}="${ruta}" value="${v}" ${v === actual ? 'checked' : ''} ${fijo ? 'disabled' : ''} class="sr-only" />${t}</label>`)
    .join('')}</span></fieldset>`;
const sobre = (ruta: string, c: CobroPlan, de: string, fijo = false) => opciones(ruta, 'base', 'Sobre', bases.map((b) => [b, b]), c.base, de, fijo);

// ---------- Reglas (textos y claves de NORIA) ----------
const reglasPlan: [string, string][] = [
  ['TC-CP-38', 'Cambiar el plan no recalcula órdenes ya guardadas: cada orden conserva el plan con el que se guardó.'],
  ['TC-CP-151', 'El servidor revisa el plan completo al guardar; un plan que no cambia no se vuelve a revisar.'],
];
const reglasFacturaCom: [string, string][] = [
  ['TC-CP-87', 'La base del % del comisionista es independiente de la de la empresa.'],
  ['TC-CP-143', 'El comisionista puede cobrar varias líneas, cada una con su base; se cobra exactamente el % capturado.'],
];
const reglasFactura: [string, string][] = [
  ['TC-CP-151', 'La factura inicial es obligatoria en un plan nuevo y el % de la empresa debe ser mayor a 0 (salvo si cobra IVA).'],
  ['TC-CP-158', 'El plan ya no se compara con el grupo más caro: el mínimo lo exige cada orden con la comisión del grupo elegido; la comisión por IVA cuenta como la tasa de IVA.'],
  ['TC-CP-100', 'Si la empresa cobra el IVA, el % y la base no participan; no se puede con base «Monto específico».'],
  ['TC-CP-23 · TC-CP-107', 'La cadena de traslados retiene lo menor entre la comisión del grupo, el tope configurado y la factura; lo que sobra es utilidad restante.'],
  ['TC-CP-149', 'Si el cliente tiene marcada la retención completa, la cadena retiene toda la comisión de la factura y la utilidad restante queda en 0.'],
];
const reglasEstrategias: [string, string][] = [
  ['TC-CP-151', 'Una estrategia no se repite en el mismo plan y ningún % puede quedar entre 0 y 0.1.'],
  ['TC-CP-97', 'La comisión de una estrategia puede calcularse sobre un monto distinto al que se entrega.'],
  ['TC-CP-96', 'Residual: se declara el retorno del cliente y el comisionista cobra el resto; no lleva %.'],
  ['TC-CP-98', 'En sobrenómina el esquema de cobro sólo identifica la base del reparto; no escribe el %.'],
];
/** Se quedan abiertas o cerradas aunque la ventana se vuelva a pintar */
const reglasAbiertas = new Set<string>();
const reglas = (id: string, lista: [string, string][]) =>
  `<details data-reglas="${id}" ${reglasAbiertas.has(id) ? 'open' : ''} class="group/r mb-2"><summary class="inline-flex min-h-8 cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium text-violet-fg select-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-ring [&::-webkit-details-marker]:hidden"><svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="transition-transform group-open/r:rotate-90"><path d="M9 6l6 6-6 6"/></svg><span class="group-open/r:hidden">Ver reglas (${lista.length})</span><span class="hidden group-open/r:inline">Ocultar reglas</span></summary>
    <ul class="m-0 mt-1 flex list-none flex-col gap-1.5 rounded-xl border border-violet-line/40 bg-violet-bg/40 px-4 py-3 text-xs leading-relaxed text-fg-2">${lista.map(([k, t]) => `<li><span class="mr-1.5 font-mono text-[0.6875rem] text-violet-fg">${k}</span>${t}</li>`).join('')}</ul></details>`;
/** "Calcular esquema de cobro": la regla como se negoció, por estrategia. El %Comisionista lo deduce el servidor */
const esquemas = new Map<string, { abierto: boolean; pct: string; iva: boolean }>();
const esquemaDe = (k: string) => esquemas.get(k) ?? { abierto: false, pct: '', iva: true };
function esquema(k: string, nombre: string) {
  const s = esquemaDe(k);
  return `<details data-esquema="${esc(k)}" data-solo-edicion ${s.abierto ? 'open' : ''} class="group/e"><summary class="inline-flex min-h-8 cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium text-violet-fg select-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-ring [&::-webkit-details-marker]:hidden"><svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="transition-transform group-open/e:rotate-90"><path d="M9 6l6 6-6 6"/></svg>Calcular esquema de cobro</summary>
    <div class="mt-1 flex flex-col gap-2 rounded-xl border border-violet-line/40 bg-violet-bg/40 px-4 py-3 text-xs text-fg-2">
      <p class="m-0">Captura la regla como se negoció y el asistente deduce el <strong>%Comisionista</strong>.</p>
      <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label class="flex items-center gap-2">Comisión base al cliente<span class="relative block w-24"><input type="number" min="0" max="100" step="0.01" inputmode="decimal" data-esq-pct value="${esc(s.pct)}" placeholder="4" aria-label="Comisión base al cliente (%) · ${nombre}" class="${campoNum} h-9" /><span aria-hidden="true" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted">%</span></span></label>
        <label class="flex min-h-8 cursor-pointer items-center gap-2"><input type="checkbox" data-esq-iva ${s.iva ? 'checked' : ''} class="size-4 accent-brand" />Agregar IVA (16% sobre subtotal)</label>
      </div>
      <p data-esq-nota ${s.pct ? '' : 'hidden'} class="m-0 text-muted">${NOTA_ESQUEMA}</p>
    </div></details>`;
}
const NOTA_ESQUEMA = 'El %Comisionista se deduce al conectar el servidor; mientras, captúralo arriba.';

/** Entre 0 y 0.1 no se permite (TC-CP-151) */
const muyChico = (n: number) => n > 0 && n < 0.1;

let abierto: { plan: PlanComision; inicial: string; o: Abrir } | null = null;
/** ¿Hay un plan abierto con cambios sin guardar? */
export const planSucio = () => !!abierto && JSON.stringify(abierto.plan) !== abierto.inicial;

/** Prepara la ventana (una vez por pantalla) y devuelve la función que la abre */
export function prepararPlan() {
  const dlg = q<HTMLDialogElement>('[data-dlg-plan]');
  const cuerpo = q('[data-plan-cuerpo]', dlg);
  const lado = () => q<HTMLInputElement>('input[name="plan-lado"]:checked', dlg).value as 'empresa' | 'comisionista';
  const resultado = q('[data-as-resultado]', dlg);
  soloConsulta(dlg);

  /** Encuentra el cobro que edita un campo: "fe", "fc" (factura), "e:0" (empresa) o "c:0:1" (comisionista, línea) */
  function cobroDe(ruta: string): CobroPlan {
    const p = abierto!.plan;
    if (ruta === 'fe') return p.factura.empresa;
    if (ruta === 'fc') return p.factura.comisionista;
    const [l, i, j] = ruta.split(':');
    const e = p.estrategias[Number(i)];
    return l === 'e' ? e.empresa : e.comisionista.lineas[Number(j)];
  }

  const errorFactura = '<p data-plan-error role="alert" hidden class="m-0 mt-1.5 text-xs text-danger-fg"></p>';
  function factura(l: 'empresa' | 'comisionista') {
    const f = abierto!.plan.factura;
    const aplica = f[l].aplica;
    const cabeza = `<div class="mb-2 flex items-center justify-between gap-3"><h3 class="m-0 text-sm font-semibold text-fg">Factura inicial</h3>
      <label class="flex min-h-8 cursor-pointer items-center gap-2 text-xs font-medium text-fg-2"><input type="checkbox" data-aplica="${l}" ${aplica ? 'checked' : ''} class="size-4 accent-brand" />Aplica</label></div>${reglas('factura', l === 'empresa' ? reglasFactura : reglasFacturaCom)}`;
    if (!aplica) return `${cabeza}<p class="m-0 rounded-xl border border-dashed border-line-strong px-4 py-4 text-center text-xs text-muted">${l === 'empresa' ? 'La empresa' : 'El comisionista'} no cobra factura inicial.</p>${l === 'empresa' ? errorFactura : ''}`;
    if (l === 'comisionista') return `${cabeza}<div class="${caja} flex flex-wrap items-end gap-x-5 gap-y-3">${porcentaje('fc', 'Comisión', f.comisionista.pct, 'factura inicial')}${sobre('fc', f.comisionista, 'factura inicial')}</div>`;
    const iva = f.empresa.cobra === 'iva';
    return `${cabeza}<div class="${caja} flex flex-wrap items-end gap-x-5 gap-y-3">
      ${opciones('fe', 'cobra', 'Cobra', [['porcentaje', 'Porcentaje'], ['iva', 'IVA']], f.empresa.cobra, 'factura inicial')}
      ${iva ? '' : porcentaje('fe', 'Comisión', f.empresa.pct, 'factura inicial') + sobre('fe', f.empresa, 'factura inicial')}</div>
      ${errorFactura}`;
  }

  function estrategia(e: EstrategiaPlan, i: number) {
    const nombre = esc(e.label);
    const fijo = !!baseFija(e.k);
    const borrar = `<button type="button" data-plan-quitar="${i}" data-solo-edicion aria-label="Quitar ${nombre} del plan" title="Quitar ${nombre} del plan" class="${quitar}">${basura}</button>`;
    const titulo = `<p class="m-0 text-sm font-semibold text-fg max-lg:basis-full lg:w-36 ${lado() === 'empresa' ? 'lg:self-center' : 'lg:pt-7'}">${nombre}</p>`;
    if (lado() === 'empresa')
      return `<li class="${caja} flex flex-wrap items-end gap-x-5 gap-y-3">${titulo}${porcentaje(`e:${i}`, 'Comisión', e.empresa.pct, e.label)}${sobre(`e:${i}`, e.empresa, e.label, fijo)}
        <label class="block w-36"><span class="${etiqueta}">ISR</span><select data-isr="${i}" aria-label="ISR · ${nombre}" class="h-10 w-full appearance-none rounded-lg border border-line-strong bg-field pr-8 pl-3 text-sm text-fg outline-none focus:border-brand-ring focus:ring-3 focus:ring-brand-ring/25"><option value="no">No aplica</option><option value="scp" ${e.isr === 'scp' ? 'selected' : ''}>Matriz SCP</option></select></label>
        <span class="ml-auto">${borrar}</span></li>`;
    const c = e.comisionista;
    return `<li class="${caja} flex flex-wrap items-start gap-x-5 gap-y-3">${titulo}
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        ${
          c.residual
            ? '<p class="m-0 text-xs text-fg-2">Cobra lo que quede del retorno, sin porcentaje.</p>'
            : c.lineas
                .map((x, j) => `<div class="flex flex-wrap items-end gap-x-5 gap-y-3">${porcentaje(`c:${i}:${j}`, 'Comisión', x.pct, `${e.label}${j ? `, línea ${j + 1}` : ''}`)}${sobre(`c:${i}:${j}`, x, `${e.label}${j ? `, línea ${j + 1}` : ''}`, fijo)}${j ? `<button type="button" data-linea-quitar="${i}:${j}" data-solo-edicion aria-label="Quitar línea ${j + 1} de ${nombre}" title="Quitar línea" class="${quitar} text-lg leading-none">×</button>` : ''}</div>`)
                .join('')
        }
        <div class="flex flex-wrap items-center gap-x-5 gap-y-1">
          <label class="flex min-h-8 cursor-pointer items-center gap-2 text-xs text-fg-2"><input type="checkbox" data-residual="${i}" ${c.residual ? 'checked' : ''} class="size-4 accent-brand" />Cobra el residual del retorno (sin %)</label>
          ${c.residual ? '' : `<button type="button" data-linea="${i}" data-solo-edicion title="Otro porcentaje con su propia base" class="min-h-8 cursor-pointer rounded text-xs font-semibold text-brand-soft hover:underline focus-visible:outline-2 focus-visible:outline-brand-ring">+ Agregar línea</button>`}
        </div>
        ${c.residual ? '' : esquema(e.k, nombre)}
      </div>${borrar}</li>`;
  }

  function pintar() {
    const p = abierto!.plan;
    const ya = new Set(p.estrategias.map((e) => e.k));
    const libres = estrategiasDisponibles().filter((e) => !ya.has(e.k));
    cuerpo.innerHTML = `<section>${factura(lado())}</section>
      <section><h3 class="m-0 mb-2 text-sm font-semibold text-fg">Estrategias <span class="font-normal text-muted">(${p.estrategias.length})</span></h3>
        ${reglas('estrategias', reglasEstrategias)}<p data-plan-error-e role="alert" hidden class="m-0 mb-2 text-xs text-danger-fg"></p>
        ${p.estrategias.length ? `<ul class="m-0 flex list-none flex-col gap-2 p-0">${p.estrategias.map(estrategia).join('')}</ul>` : '<p class="m-0 rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-xs text-muted">Este plan todavía no tiene estrategias.</p>'}
        ${libres.length ? `<div data-solo-edicion class="mt-3 flex flex-wrap items-center gap-1.5"><span class="mr-1 text-xs text-muted">Agregar:</span>${libres.map((e) => `<button type="button" data-plan-agregar="${esc(e.k)}" class="inline-flex min-h-8 cursor-pointer items-center rounded-full border border-line-strong px-3 text-xs font-medium text-fg-2 transition hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring">+ ${esc(e.label)}</button>`).join('')}</div>` : ''}
      </section>`;
    estado();
  }
  function estado() {
    const s = planSucio();
    q<HTMLButtonElement>('[data-plan-guardar]', dlg).disabled = !s;
    q('[data-plan-estado]', dlg).textContent = s ? 'Hay cambios sin guardar.' : 'Sin cambios.';
    if (!s) preguntar(false);
    resultado.replaceChildren(); // lo que dijo el asistente ya no corresponde
  }
  /** Al cerrar con cambios se pregunta en el mismo pie (sin una ventana sobre otra) */
  function preguntar(si: boolean) {
    q('[data-plan-pie]', dlg).hidden = si;
    q('[data-plan-salir]', dlg).hidden = !si;
    if (si) q<HTMLButtonElement>('[data-plan-seguir]', dlg).focus();
  }
  const cerrar = () => (planSucio() ? preguntar(true) : dlg.close());

  // ---------- Cambios ----------
  cuerpo.addEventListener('input', (ev) => {
    const i = ev.target as HTMLInputElement;
    const esq = i.closest<HTMLElement>('[data-esquema]');
    if (esq) {
      const k = esq.dataset.esquema!;
      const pct = q<HTMLInputElement>('[data-esq-pct]', esq).value;
      esquemas.set(k, { abierto: true, pct, iva: q<HTMLInputElement>('[data-esq-iva]', esq).checked });
      q('[data-esq-nota]', esq).hidden = !pct;
      return;
    }
    if (i.dataset.pct === undefined || !puedeAdministrar()) return;
    cobroDe(i.dataset.pct).pct = Math.min(100, Math.max(0, Number(i.value) || 0));
    const err = cuerpo.querySelector<HTMLElement>('[data-plan-error]');
    if (err && i.dataset.pct === 'fe') err.hidden = true;
    if (i.dataset.pct.includes(':')) {
      q('[data-plan-error-e]', cuerpo).hidden = true;
      i.removeAttribute('aria-invalid');
    }
    estado();
  });
  cuerpo.addEventListener('change', (ev) => {
    if (!puedeAdministrar()) return;
    const i = ev.target as HTMLInputElement;
    if (i.closest('[data-esquema]')) return; // no es parte del plan
    const d = i.dataset;
    const p = abierto!.plan;
    if (d.pct !== undefined) {
      // Se ve lo que de verdad se guarda (entre 0 y 100)
      i.value = String(cobroDe(d.pct).pct || '');
      return;
    }
    if (d.base !== undefined) cobroDe(d.base).base = i.value as BasePlan;
    else if (d.isr !== undefined) p.estrategias[Number(d.isr)].isr = i.value as EstrategiaPlan['isr'];
    else {
      let foco = '';
      if (d.cobra !== undefined) {
        p.factura.empresa.cobra = i.value as 'porcentaje' | 'iva';
        // Con IVA no se puede la base «Monto específico» (TC-CP-100)
        if (i.value === 'iva' && p.factura.empresa.base === 'Monto específico') p.factura.empresa.base = 'Total';
        foco = `[data-cobra][value="${i.value}"]`;
      } else if (d.aplica !== undefined) {
        p.factura[d.aplica as 'empresa' | 'comisionista'].aplica = i.checked;
        foco = '[data-aplica]';
      } else if (d.residual !== undefined) {
        p.estrategias[Number(d.residual)].comisionista.residual = i.checked;
        foco = `[data-residual="${d.residual}"]`;
      }
      pintar();
      if (foco) q(foco, cuerpo).focus();
      return;
    }
    estado();
  });
  // «toggle» no burbujea: se escucha al bajar
  cuerpo.addEventListener('toggle', (ev) => {
    const d = ev.target as HTMLDetailsElement;
    if (d.dataset.reglas) reglasAbiertas[d.open ? 'add' : 'delete'](d.dataset.reglas);
    if (d.dataset.esquema) esquemas.set(d.dataset.esquema, { ...esquemaDe(d.dataset.esquema), abierto: d.open });
  }, true);
  cuerpo.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest('button');
    if (!b || !puedeAdministrar()) return;
    const d = b.dataset;
    const p = abierto!.plan;
    let foco = '';
    if (d.planAgregar) {
      const e = estrategiasDisponibles().find((x) => x.k === d.planAgregar)!;
      const base = baseFija(e.k) ?? 'Total';
      p.estrategias.push({ ...e, empresa: { pct: 0, base }, isr: 'no', comisionista: { lineas: [{ pct: 0, base }], residual: false } });
      const n = p.estrategias.length - 1;
      foco = `[data-pct="${lado() === 'empresa' ? `e:${n}` : `c:${n}:0`}"]`;
    } else if (d.planQuitar) p.estrategias.splice(Number(d.planQuitar), 1);
    else if (d.linea) {
      const e = p.estrategias[Number(d.linea)];
      e.comisionista.lineas.push({ pct: 0, base: baseFija(e.k) ?? 'Total' });
      foco = `[data-pct="c:${d.linea}:${e.comisionista.lineas.length - 1}"]`;
    } else if (d.lineaQuitar) {
      const [i, j] = d.lineaQuitar.split(':').map(Number);
      p.estrategias[i].comisionista.lineas.splice(j, 1);
    } else return;
    pintar();
    if (foco) q(foco, cuerpo).focus();
  });
  for (const r of qa('input[name="plan-lado"]', dlg)) r.addEventListener('change', pintar);

  // ---------- Lo que no cumple las reglas ----------
  interface Problema { lado: 'empresa' | 'comisionista'; donde: string; texto: string; foco: string }
  function problemas(plan: PlanComision, nuevo: boolean): Problema[] {
    const l: Problema[] = [];
    const f = plan.factura.empresa;
    // Obligatoria en un plan nuevo y con % mayor a 0, salvo IVA (TC-CP-151). El mínimo del grupo lo revisa cada orden (TC-CP-158)
    if (!f.aplica && nuevo) l.push({ lado: 'empresa', donde: '[data-plan-error]', texto: 'La factura inicial es obligatoria en un plan nuevo.', foco: '[data-aplica="empresa"]' });
    if (f.aplica && f.cobra === 'porcentaje' && !f.pct) l.push({ lado: 'empresa', donde: '[data-plan-error]', texto: 'Escribe el porcentaje de la factura inicial.', foco: '[data-pct="fe"]' });
    plan.estrategias.forEach((e, i) => {
      const chico = (lado: Problema['lado'], ruta: string) => l.push({ lado, donde: '[data-plan-error-e]', texto: `${e.label}: el % no puede quedar entre 0 y 0.1.`, foco: `[data-pct="${ruta}"]` });
      if (muyChico(e.empresa.pct)) chico('empresa', `e:${i}`);
      if (!e.comisionista.residual) e.comisionista.lineas.forEach((x, j) => muyChico(x.pct) && chico('comisionista', `c:${i}:${j}`));
    });
    return l;
  }
  function mostrar(m: Problema) {
    q<HTMLInputElement>(`input[name="plan-lado"][value="${m.lado}"]`, dlg).checked = true;
    pintar();
    const err = q(m.donde, cuerpo);
    err.textContent = m.texto;
    err.hidden = false;
    const campo = q<HTMLInputElement>(m.foco, cuerpo);
    if (campo.dataset.pct) campo.setAttribute('aria-invalid', 'true');
    campo.focus();
  }

  // ---------- Asistente de captura (lib/planAsistente) ----------
  const texto = q<HTMLTextAreaElement>('[data-as-texto]', dlg);
  const proponer = q<HTMLButtonElement>('[data-as-proponer]', dlg);
  const decir = (titulo: string, lista: string[], avisos: string[] = []) => {
    resultado.innerHTML = `<p class="m-0 font-semibold text-fg">${esc(titulo)}</p>${lista.length ? `<ul class="m-0 mt-1 list-disc pl-4">${lista.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${avisos.map((x) => `<p class="m-0 mt-1 text-warn-fg">${esc(x)}</p>`).join('')}`;
  };
  texto.addEventListener('input', () => (proponer.disabled = !texto.value.trim()));
  proponer.addEventListener('click', () => {
    if (!puedeAdministrar()) return;
    const antes = abierto!.plan;
    const r = proponerPlan(texto.value, antes, estrategiasDisponibles(), baseFija);
    const cambios = diferencias(antes, r.plan);
    abierto!.plan = r.plan;
    pintar();
    decir(cambios.length ? 'Se llenó el borrador. Revísalo antes de guardar:' : r.cambio ? 'El plan ya estaba así.' : 'No se pudo proponer un plan con ese texto.', cambios, r.avisos);
  });
  q('[data-as-revisar]', dlg).addEventListener('click', () => {
    const { plan, inicial, o } = abierto!;
    const cambios = diferencias(JSON.parse(inicial) as PlanComision, plan);
    const mal = problemas(plan, !o.plan).map((x) => x.texto);
    decir(!cambios.length ? 'No hay cambios por guardar.' : mal.length ? 'Falta corregir antes de guardar. Tus cambios:' : 'Todo en orden. Esto cambia al guardar:', cambios, cambios.length ? mal : []);
  });

  // ---------- Guardar y cerrar ----------
  q('[data-plan-guardar]', dlg).addEventListener('click', () => {
    const { plan, o } = abierto!;
    const mal = problemas(plan, !o.plan)[0];
    if (mal) return mostrar(mal);
    o.guardar(structuredClone(plan));
    abierto!.inicial = JSON.stringify(plan);
    dlg.close();
    avisar(o.pendiente ? `Plan con ${o.pendiente === 'cliente' ? o.comisionista : o.cliente} listo. Se guarda junto con el ${o.pendiente}.` : `Se guardó el plan de ${o.cliente} con ${o.comisionista}.`);
  });
  q('[data-plan-seguir]', dlg).addEventListener('click', () => {
    preguntar(false);
    q('[data-plan-guardar]', dlg).focus();
  });
  q('[data-plan-descartar]', dlg).addEventListener('click', () => dlg.close());
  for (const b of qa('[data-plan-cerrar]', dlg)) b.addEventListener('click', cerrar);
  dlg.addEventListener('mousedown', (e) => e.target === dlg && cerrar());
  dlg.addEventListener('cancel', (e) => {
    if (e.target !== dlg) return;
    e.preventDefault();
    cerrar();
  });
  dlg.addEventListener('close', () => (abierto = null));

  return (o: Abrir) => {
    const plan = structuredClone(o.plan ?? planVacio());
    abierto = { plan, inicial: JSON.stringify(plan), o };
    q('[data-plan-cliente]', dlg).textContent = o.cliente;
    q('[data-plan-comisionista]', dlg).textContent = o.comisionista;
    q('[data-plan-guardar-txt]', dlg).textContent = o.pendiente ? 'Listo' : 'Guardar plan';
    q<HTMLInputElement>('input[name="plan-lado"][value="empresa"]', dlg).checked = true;
    preguntar(false);
    q('[data-plan-asistente]', dlg).hidden = !leerAsistente().encendido; // se enciende en Configuración › Sistema
    q<HTMLDetailsElement>('[data-plan-asistente]', dlg).open = false;
    texto.value = '';
    proponer.disabled = true;
    esquemas.clear();
    q('[data-plan-reglas]', dlg).innerHTML = reglas('plan', reglasPlan);
    pintar();
    dlg.showModal();
    q('[data-plan-scroll]', dlg).scrollTop = 0;
  };
}
