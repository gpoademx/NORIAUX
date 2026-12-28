/** Pregunta con el modal de confirmación de la app (ConfirmDialog.astro). Resuelve true si acepta. */
export interface OpcionesConfirmar {
  titulo: string;
  mensaje: string;
  /** Texto del botón de aceptar, p. ej. "Eliminar" */
  aceptar: string;
  /** "peligro" (rojo, para borrar), "normal" (azul), "aviso" (ámbar, para advertir antes de seguir), "enviar" (azul, con ícono de envío)
   *  o "salir" (cambios sin guardar: lo seguro, quedarse, es el botón principal y salir queda como acción secundaria en rojo) */
  tono?: 'peligro' | 'normal' | 'aviso' | 'enviar' | 'salir';
  /** Texto del botón de no aceptar; por omisión "Cancelar" */
  cancelar?: string;
  /** Datos que se muestran en un recuadro, p. ej. [['Monto', '$300.00']] */
  detalle?: [string, string][];
  /** Medidor visual: lo que se lleva + lo que agrega esta acción contra un tope */
  medidor?: Medidor;
  /** Línea pequeña arriba de los botones, p. ej. quién más verá esto */
  nota?: string;
}

export interface Medidor {
  /** Número grande, p. ej. "397%" */
  valor: string;
  /** Junto al número, p. ej. "del máximo de diciembre" */
  valorNota: string;
  /** Etiqueta a la derecha, p. ej. "Excede por $297,300.00" */
  chip: string;
  /** Rojo (pasa el tope) o ámbar */
  critico: boolean;
  base: number;
  nuevo: number;
  tope: number;
  /** Textos de la leyenda (montos ya con formato) */
  leyenda: { base?: [string, string]; nuevo?: [string, string]; tope: [string, string] };
}

function pintarMedidor(caja: HTMLElement, m: Medidor) {
  const $ = (s: string) => caja.querySelector<HTMLElement>(s)!;
  caja.dataset.critico = String(m.critico);
  $('[data-m-valor]').textContent = m.valor;
  $('[data-m-valor-nota]').textContent = m.valorNota;
  $('[data-m-chip]').textContent = m.chip;
  // Escala: lo que sea mayor entre el total y el tope, para que la marca del tope siempre quepa
  const escala = Math.max(m.base + m.nuevo, m.tope) || 1;
  const pct = (n: number) => `${(n / escala) * 100}%`;
  const base = $('[data-m-base]');
  const nuevo = $('[data-m-nuevo]');
  base.style.width = pct(m.base);
  base.hidden = !m.base;
  nuevo.style.left = m.base ? `calc(${pct(m.base)} + 2px)` : '0';
  nuevo.style.width = m.base ? `max(0px, calc(${pct(m.nuevo)} - 2px))` : pct(m.nuevo);
  nuevo.hidden = !m.nuevo;
  $('[data-m-tope]').style.left = pct(m.tope);
  // La etiqueta "Máximo" se alinea al borde cuando la marca queda en un extremo, para no salirse
  const pos = m.tope / escala;
  const txt = $('[data-m-tope-txt]');
  txt.style.left = pos > 0.88 ? 'auto' : pos < 0.12 ? '0' : '';
  txt.style.right = pos > 0.88 ? '0' : '';
  txt.style.translate = pos > 0.88 || pos < 0.12 ? '0' : '';

  const muestra = {
    base: 'size-2.5 rounded-full bg-brand',
    nuevo: 'size-2.5 rounded-full bg-warn group-data-[critico=true]/m:bg-danger',
    tope: 'h-3 w-0.5 rounded-full bg-fg',
  };
  const filas = (['base', 'nuevo', 'tope'] as const).flatMap((k) => {
    const par = m.leyenda[k];
    if (!par) return [];
    const div = document.createElement('div');
    const dt = document.createElement('dt');
    dt.className = 'flex items-center gap-1.5 text-muted';
    const punto = document.createElement('span');
    punto.className = `shrink-0 ${muestra[k]}`;
    dt.append(punto, par[0]);
    const dd = document.createElement('dd');
    dd.className = 'm-0 mt-0.5 font-semibold tabular-nums text-fg';
    dd.textContent = par[1];
    div.append(dt, dd);
    return [div];
  });
  $('[data-m-leyenda]').replaceChildren(...filas);
}

export function confirmar({ titulo, mensaje, aceptar, cancelar = 'Cancelar', tono = 'peligro', detalle = [], medidor, nota }: OpcionesConfirmar): Promise<boolean> {
  const dlg = document.querySelector<HTMLDialogElement>('[data-confirmar]');
  if (!dlg) return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
  const $ = (s: string) => dlg.querySelector<HTMLElement>(s)!;

  $('[data-tono]').dataset.tono = tono;
  $('[data-confirmar-titulo]').textContent = titulo;
  $('[data-confirmar-mensaje]').textContent = mensaje;
  $('[data-confirmar-si]').textContent = aceptar;
  $('[data-confirmar-no]').textContent = cancelar;
  const dl = $('[data-confirmar-detalle]');
  dl.replaceChildren(
    ...detalle.map(([k, v]) => {
      const fila = document.createElement('div');
      fila.className = 'flex justify-between gap-x-4 max-sm:flex-wrap'; // en celular, lo que no cabe baja de línea
      const dt = document.createElement('dt');
      dt.className = 'text-fg-2';
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.className = 'm-0 ml-auto text-right font-semibold tabular-nums';
      dd.textContent = v;
      fila.append(dt, dd);
      return fila;
    }),
  );
  dl.hidden = !detalle.length;
  const caja = $('[data-confirmar-medidor]');
  caja.hidden = !medidor;
  if (medidor) pintarMedidor(caja, medidor);
  $('[data-confirmar-nota]').hidden = !nota;
  $('[data-confirmar-nota-texto]').textContent = nota ?? '';

  const previo = document.activeElement as HTMLElement | null;
  return new Promise((resolver) => {
    let respuesta = false;
    const si = () => {
      respuesta = true;
      dlg.close();
    };
    const no = () => dlg.close();
    const fuera = (e: MouseEvent) => e.target === dlg && dlg.close();
    $('[data-confirmar-si]').addEventListener('click', si);
    $('[data-confirmar-no]').addEventListener('click', no);
    dlg.addEventListener('click', fuera);
    dlg.addEventListener(
      'close',
      () => {
        $('[data-confirmar-si]').removeEventListener('click', si);
        $('[data-confirmar-no]').removeEventListener('click', no);
        dlg.removeEventListener('click', fuera);
        previo?.focus();
        resolver(respuesta);
      },
      { once: true },
    );
    dlg.showModal();
    // Por seguridad, el foco empieza en "Cancelar" (Enter no borra por accidente).
    $('[data-confirmar-no]').focus();
  });
}
