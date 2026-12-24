/**
 * Cuentas bancarias como en NORIA (Editar empresa y Editar proveedor): lista a la izquierda y la cuenta elegida a la
 * derecha (banco, CLABE, alias, datos internacionales, límites de ingresos y Activa/Inactiva).
 *
 * La página pone: ul [data-cuentas], div [data-cuenta-editor], botón [data-agregar-cuenta], un <datalist> de bancos y
 * el diálogo [data-dlg-cuenta] con su form [data-form-cuenta] (clabe, banco, moneda, alias y avisos [data-ce]).
 */
import { q, qa } from './ui';
import { esc } from './listaTesoreria';
import { cerrables, copiar, digitos, formatoClabe, type Cuenta } from './directorio';
import { grupoSegmentos, segmento } from '../components/directorio/estilos';

interface Opciones {
  /** Las cuentas del registro (función: el registro se vuelve a clonar al guardar) */
  cuentas: () => Cuenta[];
  /** Id del <datalist> de bancos */
  bancos: string;
  /** "la empresa", "el proveedor"…, para los textos */
  dueno: string;
  /** Si la CLABE ya es de otro registro, su descripción ("ACME (PRV-00012)") */
  deOtro?: (clabe: string) => string | undefined;
  /** Hubo un cambio (para el "Hay cambios sin guardar") */
  alCambiar: () => void;
}

const entrada = 'h-10 w-full rounded-lg border border-line bg-field px-3 text-sm text-fg outline-none transition placeholder:text-muted/80 hover:border-line-strong focus:border-brand-ring focus:ring-3 focus:ring-brand-ring/20';
const opcion = `${segmento} has-checked:first:text-ok-fg has-checked:last:text-danger-fg`;
const nombreCuenta = (c: Cuenta, i: number) => c.alias || `Cuenta ${i + 1}`;
const numero = (v?: number) => (v == null ? '' : String(v));
const dinero = (n: number) => `$${n.toLocaleString('es-MX', { maximumFractionDigits: 2 })}`;
const avisoLimites = (l: NonNullable<Cuenta['limites']>) =>
  l.operacion && l.mensual && l.mensual < l.operacion ? 'El límite mensual es menor que el límite por operación.' : l.mensual && l.anual && l.anual < l.mensual ? 'El límite anual es menor que el límite mensual.' : '';

export function editorCuentas({ cuentas, bancos, dueno, deOtro, alCambiar }: Opciones) {
  let elegida = 0;
  /** "de la empresa" / "del proveedor" */
  const deDueno = dueno.startsWith('el ') ? `del ${dueno.slice(3)}` : `de ${dueno}`;
  /** Cuentas agregadas y aún sin guardar: sólo esas se pueden quitar */
  const nuevas = new Set<string>();
  const lista = q('[data-cuentas]');
  const editor = q('[data-cuenta-editor]');
  const botonAgregar = q('[data-agregar-cuenta]');

  function renderLista() {
    const l = cuentas();
    elegida = Math.min(elegida, Math.max(0, l.length - 1));
    lista.innerHTML = l.length
      ? l
          .map((c, i) => {
            const lim = c.limites && Object.values(c.limites).some((v) => v != null);
            return `<li><button type="button" data-elegir="${i}" aria-current="${i === elegida}" class="flex w-full cursor-pointer flex-col gap-0.5 rounded-lg border border-transparent px-3 py-2 text-left transition hover:bg-tinte/[0.03] aria-[current=true]:border-brand/50 aria-[current=true]:bg-brand-tint focus-visible:outline-2 focus-visible:outline-brand-ring">
              <span class="flex items-center gap-2"><span class="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold text-fg">${esc(nombreCuenta(c, i))}</span><span class="text-[0.6875rem] font-semibold ${c.activa === false ? 'text-muted' : 'text-ok-fg'}">${c.activa === false ? 'Inactiva' : 'Activa'}</span></span>
              <span class="flex items-center gap-2 text-[0.6875rem] text-muted"><span class="truncate">${esc(c.banco)} · ····${c.clabe.slice(-4)}</span><span class="rounded bg-tinte/[0.06] px-1">${c.moneda ?? 'MXN'}</span>${lim ? '<span class="text-warn-fg">Con límites</span>' : ''}${c.alias ? '' : '<span class="text-warn-fg">Sin alias</span>'}</span></button></li>`;
          })
          .join('')
      : '<li class="px-3 py-10 text-center text-xs text-muted">No hay cuentas bancarias registradas.</li>';
  }

  function renderEditor() {
    const c = cuentas()[elegida];
    if (!c) {
      editor.innerHTML = `<div class="m-auto flex flex-col items-center gap-3 py-10 text-center"><p class="m-0 text-sm text-fg-2">No hay cuentas bancarias registradas.</p><button type="button" data-agregar-cuenta class="${botonAgregar.className}">+ Agregar primera cuenta</button></div>`;
      return;
    }
    const l = c.limites ?? {};
    const it = c.internacional ?? {};
    const aviso = avisoLimites(l);
    editor.innerHTML = `
      <div class="flex flex-wrap items-center gap-3">
        <h2 class="m-0 min-w-0 flex-1 truncate text-[0.9375rem] font-semibold text-fg">${esc(nombreCuenta(c, elegida))}${c.alias ? ` <span class="text-xs font-normal text-muted">Cuenta ${elegida + 1}</span>` : ''}</h2>
        <span class="${grupoSegmentos} h-8">
          <label class="${opcion}"><input type="radio" name="cuentaActiva" value="1" ${c.activa !== false ? 'checked' : ''} class="sr-only" />Activa</label>
          <label class="${opcion}"><input type="radio" name="cuentaActiva" value="0" ${c.activa === false ? 'checked' : ''} class="sr-only" />Inactiva</label>
        </span>
        ${nuevas.has(c.clabe) ? `<button type="button" data-quitar-cuenta class="cursor-pointer rounded-md px-2 py-1 text-xs text-danger-fg hover:bg-danger/10">Quitar</button>` : ''}
      </div>
      <div class="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-fg-2"><span>Banco</span><input data-c="banco" list="${bancos}" value="${esc(c.banco)}" class="${entrada}" /><span class="text-[0.6875rem] font-normal text-muted">El banco elegido se conserva para esta cuenta; no modifica el catálogo de bancos.</span></label>
        <div class="flex flex-col gap-1.5 text-xs font-medium text-fg-2"><span>Moneda</span><span class="inline-flex h-10 items-center rounded-lg border border-ok/30 bg-ok/10 px-3 text-xs font-bold text-ok-fg">${c.moneda ?? 'MXN'}</span></div>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-well px-3 py-2"><span class="text-xs text-muted">CLABE</span><span class="font-mono text-[0.8125rem] text-fg">${formatoClabe(c.clabe)}</span><span class="flex-1 text-[0.6875rem] text-muted">Plaza ${c.clabe.slice(3, 6)} · Cuenta ${c.clabe.slice(6, 17)}</span><button type="button" data-copiar-clabe class="cursor-pointer rounded px-1.5 text-xs font-semibold text-brand-soft hover:underline">Copiar</button></div>
      <label class="flex flex-col gap-1.5 text-xs font-medium text-fg-2"><span>Alias</span><input data-c="alias" value="${esc(c.alias ?? '')}" placeholder="${esc(c.banco)} ${c.moneda ?? 'MXN'}" autocomplete="off" class="${entrada}" />
        <span class="text-[0.6875rem] font-normal ${c.alias ? 'text-muted' : 'text-warn-fg'}">${c.alias ? 'Con esto se identifica la cuenta al dispersar.' : `Sin alias: al dispersar se listará con el nombre ${deDueno}.`}</span></label>
      <details class="group/i rounded-lg border border-line" ${Object.values(it).some(Boolean) ? 'open' : ''}>
        <summary class="cursor-pointer list-none px-3 py-2.5 text-xs font-semibold text-fg-2 [&::-webkit-details-marker]:hidden"><span class="inline-block transition group-open/i:rotate-90">▸</span> Datos bancarios internacionales</summary>
        <div class="grid gap-3 border-t border-line-soft p-3 sm:grid-cols-2">
          ${[['swift', 'SWIFT / BIC'], ['aba', 'ABA / Routing'], ['iban', 'IBAN'], ['bancoIntermediario', 'Banco intermediario']].map(([k, t]) => `<label class="flex flex-col gap-1.5 text-xs font-medium text-fg-2"><span>${t}</span><input data-i="${k}" value="${esc((it as Record<string, string | undefined>)[k] ?? '')}" autocomplete="off" class="${entrada} font-mono uppercase" /></label>`).join('')}
        </div>
      </details>
      <fieldset class="m-0 flex flex-col gap-3 border-0 border-t border-line-soft p-0 pt-4">
        <legend class="contents"><span class="flex items-center gap-2 text-[0.8125rem] font-semibold text-fg"><span class="text-warn">◆</span>Límites de ingresos <span class="text-xs font-normal text-muted">(opcional)</span></span></legend>
        <div class="grid gap-3 sm:grid-cols-3">
          ${[['operacion', 'Límite por operación', 'Ej. 500000', 'Máximo por depósito'], ['mensual', 'Límite mensual acumulado', 'Ej. 2000000', 'Acumulado en el mes'], ['anual', 'Límite anual acumulado', 'Ej. 24000000', 'Acumulado en el año']]
            .map(([k, t, ph, h]) => {
              const v = (l as Record<string, number | undefined>)[k!];
              return `<label class="flex flex-col gap-1.5 text-xs font-medium text-fg-2"><span>${t}</span><span class="relative"><span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">$</span><input data-l="${k}" type="number" min="0" step="1000" inputmode="decimal" value="${numero(v)}" placeholder="${ph}" class="${entrada} pl-6 tabular-nums" /></span><span class="text-[0.6875rem] font-normal text-muted">${v ? `${h}: ${dinero(v)}` : h}</span></label>`;
            })
            .join('')}
        </div>
        <p data-aviso-limites class="m-0 text-xs text-warn-fg" ${aviso ? '' : 'hidden'}>${aviso}</p>
      </fieldset>`;
  }

  function render() {
    renderLista();
    renderEditor();
  }

  lista.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-elegir]');
    if (!b) return;
    elegida = Number(b.dataset.elegir);
    render();
  });
  editor.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    const c = cuentas()[elegida];
    if (!c) return;
    if (t.name === 'cuentaActiva') c.activa = t.value === '1' ? undefined : false;
    else if (t.dataset.c === 'banco') c.banco = t.value.trim() || c.banco;
    else return;
    render();
    alCambiar();
  });
  editor.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    const c = cuentas()[elegida];
    if (!c) return;
    if (t.dataset.c === 'alias') c.alias = t.value.trim() || undefined;
    else if (t.dataset.i) c.internacional = { ...c.internacional, [t.dataset.i]: t.value.trim().toUpperCase() || undefined };
    else if (t.dataset.l) {
      const v = t.value === '' ? undefined : Math.max(0, Number(t.value));
      c.limites = { ...c.limites, [t.dataset.l]: v };
      const aviso = avisoLimites(c.limites);
      const p = q('[data-aviso-limites]', editor);
      p.textContent = aviso;
      p.hidden = !aviso;
    } else return;
    alCambiar();
  });
  // Al salir del alias o de un límite se refresca la lista (nombre, "Con límites")
  editor.addEventListener('focusout', (e) => {
    const t = e.target as HTMLElement;
    if (t.dataset.c === 'alias' || t.dataset.l) renderLista();
  });
  editor.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const c = cuentas()[elegida];
    if (t.closest('[data-copiar-clabe]') && c) copiar(c.clabe, 'CLABE');
    if (t.closest('[data-agregar-cuenta]')) abrir();
    if (t.closest('[data-quitar-cuenta]') && c) {
      nuevas.delete(c.clabe);
      cuentas().splice(elegida, 1);
      render();
      alCambiar();
    }
  });

  // ---------- Agregar cuenta ----------
  const dlg = q<HTMLDialogElement>('[data-dlg-cuenta]');
  const form = q<HTMLFormElement>('[data-form-cuenta]');
  const campo = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  cerrables(dlg);
  function abrir() {
    form.reset();
    for (const p of qa('[data-ce]', form)) p.hidden = true;
    dlg.showModal();
    campo('clabe').focus();
  }
  botonAgregar.addEventListener('click', abrir);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const clabe = digitos(campo('clabe').value);
    const banco = campo('banco').value.trim();
    const errores: Record<string, string> = {};
    if (clabe.length !== 18) errores.clabe = 'La CLABE debe tener 18 dígitos.';
    else if (cuentas().some((c) => c.clabe === clabe)) errores.clabe = `Esa CLABE ya está registrada en ${dueno}.`;
    else {
      const otro = deOtro?.(clabe);
      if (otro) errores.clabe = `Esa CLABE ya es de ${otro}.`;
    }
    if (!banco) errores.banco = 'Escribe el banco.';
    for (const p of qa<HTMLElement>('[data-ce]', form)) {
      p.hidden = !errores[p.dataset.ce!];
      p.textContent = errores[p.dataset.ce!] ?? '';
    }
    const primero = Object.keys(errores)[0];
    if (primero) return campo(primero).focus();
    cuentas().push({ banco: banco.toUpperCase(), clabe, moneda: campo('moneda').value as 'MXN' | 'USD', alias: campo('alias').value.trim() || undefined });
    nuevas.add(clabe);
    elegida = cuentas().length - 1;
    dlg.close();
    render();
    alCambiar();
  });

  return {
    render,
    /** Después de guardar: ya no hay cuentas nuevas por quitar */
    guardadas: () => nuevas.clear(),
  };
}
