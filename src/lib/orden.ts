/** Estado de la orden compartido entre pasos (se guarda en localStorage). */

export interface EstrategiaAgregada {
  id: number;
  k: string;
  label: string;
  base: string; // 'Subtotal' | 'Total' | 'Monto específico'
  /** Solo Eleven. `tiene`: tarjetas que el cliente ya tenía (de su alta); `cantidad`: tarjetas nuevas a emitir
   *  (0 = usa las que ya tiene); `costo`: cargo único por tarjeta. */
  tarjetas?: { tiene: number | boolean; cantidad: number; costo: number };
  /** Opción elegida en estrategias con varias (p. ej. Efectivo: 'proveedor' / 'bancarizacion') */
  variante?: string;
  varianteLabel?: string;
  /** Solo con base 'Monto específico': el monto sobre el que se aplica el porcentaje */
  montoEspecifico?: number;
  /** Ya no se captura (el monto base de Sobrenómina es el total de ingresos). Solo lo traen órdenes guardadas
   *  antes, donde aquí venía el monto específico. */
  montoBase?: number;
  empresa: string;
  pct: number;
}

export interface Ingreso {
  id: number;
  tipo: string;
  tipoCorto: string;
  banco: string;
  referencia: string;
  fecha: string; // AAAA-MM-DD
  monto: number;
  comprobante: string; // nombre del archivo
  estado: 'Registrado';
}

export interface Comisionista {
  id: number;
  nombre: string;
  estrategia: string;
  base: string; // 'Subtotal' | 'Total'
  pct: number;
  canal: string; // canal de cobro
}

export interface Traslado {
  empresa: string;
  monto: number;
  comisionPct: number; // comisión de paso
  cuenta: string;
  concepto: string;
  done: boolean;
  omitido?: boolean; // solo la empresa intermediaria es opcional
}

export type NodoTraslado = 'receptora' | 'intermediaria' | 'pagadora';

export interface Orden {
  orden: string;
  cliente: string;
  tipo: string;
  fecha: string;
  monto: string;
  moneda: string;
  origenEmpresa: string;
  origenCuenta: string;
  datosDone: boolean;
  origenDone: boolean;
  estrategias: EstrategiaAgregada[];
  ingresos: Ingreso[];
  comisionistas: Comisionista[];
  traslados?: Partial<Record<NodoTraslado, Traslado>>;
  dispersiones?: Record<string, EstadoDispersion>;
  /** Paso 6: `enviada` cuando el ejecutivo la manda a aprobación; `aprobada` cuando el aprobador o admin la aprueba */
  aprobacion?: { revisados: string[]; aprobada: boolean; fecha?: string; enviada?: boolean; enviadaFecha?: string };
  /** Paso 5: el retorno se puede partir en varias dispersiones; la utilidad es una sola y fija. */
  partesDispersion?: ParteDispersion[];
}

export interface ParteDispersion {
  id: string;
  tipo: 'retorno' | 'utilidad';
  centavos: number; // en centavos para que las sumas cuadren exacto
  comentario: string;
  vinculada: boolean;
  beneficiario?: string; // solo retorno; la utilidad usa siempre los de su definición
  cuenta?: string;
}

/** Retorno al cliente: depósito − comisiones, sin pasar de lo que queda tras los traslados. */
export function retornoCliente(o: Orden): number {
  const dep = totalDeposito(o);
  return Math.min(saldoFinalTraslados(o), dep - comisionTotal(o, dep) - comisionComisionistas(o, dep));
}

export interface EstadoDispersion {
  comentario: string;
  vinculada: boolean; // true = ya tiene cuenta de origen
}

export const saldoNeto = (t: Traslado) => t.monto - (t.monto * t.comisionPct) / 100;

/** Saldo que queda después del último traslado configurado (lo que se dispersa). */
export function saldoFinalTraslados(o: Orden): number {
  const t = o.traslados ?? {};
  for (const n of ['pagadora', 'intermediaria', 'receptora'] as NodoTraslado[]) {
    const tr = t[n];
    if (tr?.done && !tr.omitido) return saldoNeto(tr);
  }
  return totalDeposito(o);
}

const KEY = 'flujo:orden';
export const IVA = 0.16;

/** Comisionista de ejemplo (de la pantalla de Comisiones). */
export const comisionistasEjemplo: Comisionista[] = [
  { id: 1, nombre: 'TOMAS ESQUIVEL', estrategia: 'Transferencia', base: 'Subtotal', pct: 1, canal: 'Transferencia' },
];

export function loadOrden(): Orden | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Orden;
    o.ingresos ??= [];
    o.comisionistas ??= structuredClone(comisionistasEjemplo);
    return o;
  } catch {
    return null;
  }
}

export function saveOrden(o: Orden) {
  localStorage.setItem(KEY, JSON.stringify(o));
  // Avisa a los componentes que muestran datos de la orden (p. ej. NumerosOrden) para que se actualicen.
  dispatchEvent(new CustomEvent('orden:guardada', { detail: o }));
}

/** Saldo del retorno que aún no se dispersa (paso 5): retorno − dispersiones de retorno ya vinculadas. */
export function saldoRestanteCliente(o: Orden): number {
  const dispersado = (o.partesDispersion ?? []).filter((p) => p.tipo === 'retorno' && p.vinculada).reduce((a, p) => a + p.centavos, 0) / 100;
  return retornoCliente(o) - dispersado;
}

/** Orden de ejemplo para abrir un paso directamente sin pasar por el anterior. */
export const ordenEjemplo: Orden = {
  orden: '20.20.20',
  cliente: 'CONFORT TOTAL',
  tipo: 'Comisión',
  fecha: '2026-11-18',
  monto: '$2,300,000.00',
  moneda: 'MXN',
  origenEmpresa: 'Nereo Constructora',
  origenCuenta: '[BANCO] · [CUENTA 1]',
  datosDone: true,
  origenDone: true,
  estrategias: [
    { id: 1, k: 'transferencia', label: 'Transferencia', base: 'Subtotal', empresa: 'Nereo Constructora', pct: 1.5 },
    { id: 2, k: 'efectivo', label: 'Efectivo', base: 'Subtotal', empresa: 'Grupo Río', pct: 0.5 },
  ],
  ingresos: [
    {
      id: 1,
      tipo: 'Transferencia bancaria (SPEI)',
      tipoCorto: 'Transferencia SPEI',
      banco: 'ACTINVER',
      referencia: 'TYLN121225SH0',
      fecha: '2026-11-17',
      monto: 300,
      comprobante: '01.png',
      estado: 'Registrado',
    },
  ],
  comisionistas: comisionistasEjemplo,
};

export const toNum = (s: string) => {
  const n = parseFloat(String(s).replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

export const money = (n: number, moneda = 'MXN') => {
  try {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: moneda, currencyDisplay: 'narrowSymbol' }).format(n);
  } catch {
    return '$' + n.toFixed(2);
  }
};

/** Comisión de una estrategia: Subtotal = depósito sin IVA, Total = depósito, Monto específico = su propio monto. */
export const comisionDe = (e: { base: string; pct: number; montoEspecifico?: number; montoBase?: number }, total: number) => {
  const especifico = e.montoEspecifico ?? e.montoBase ?? 0; // montoBase: órdenes guardadas antes del cambio
  const base = e.base === 'Monto específico' ? especifico : e.base === 'Subtotal' ? total / (1 + IVA) : total;
  return (base * e.pct) / 100;
};

export const comisionTotal = (o: Orden, total: number) => o.estrategias.reduce((a, e) => a + comisionDe(e, total), 0);

/** Suma de los porcentajes de las estrategias (comisión de la empresa). */
export const pctEmpresa = (o: Orden) => o.estrategias.reduce((a, e) => a + e.pct, 0);

export const comisionComisionistas = (o: Orden, total: number) =>
  (o.comisionistas ?? []).reduce((a, c) => a + comisionDe(c, total), 0);

export const totalDeposito = (o: Orden) => (o.ingresos ?? []).reduce((a, i) => a + i.monto, 0);

/** 2026-11-18 → 18/11/2026 */
export const fechaCorta = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
};

/** Guarda una orden en blanco para ese cliente (fecha de hoy) y abre el paso 1. */
export function empezarOrden(cliente: string) {
  const hoy = new Date();
  const fecha = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  saveOrden({
    orden: '',
    cliente,
    tipo: 'Comisión',
    fecha,
    monto: '',
    moneda: 'MXN',
    origenEmpresa: '',
    origenCuenta: '',
    datosDone: false,
    origenDone: false,
    estrategias: [],
    ingresos: [],
    comisionistas: structuredClone(comisionistasEjemplo),
  });
  location.href = '/orden';
}
