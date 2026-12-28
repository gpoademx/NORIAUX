/** Estado de la orden compartido entre pasos (se guarda en localStorage). */
import type { Medida } from './limitesEmpresa';
import { confirmarMaximo, usoPorNombre, casiAlMaximo, avisoDe, type AvisoMaximo } from './ingresoMaximo';
import { confirmar } from './confirmar';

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
  /** Porcentaje y base vienen del plan de comisiones (sin ajustes a mano): se mantienen al día con él */
  delPlan?: boolean;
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
  /** Viene del plan de comisiones (lib/planOrden): quién es y qué línea del plan */
  codigo?: string;
  clave?: string;
  montoEspecifico?: number;
  /** Cobra el residual del retorno (sin %) */
  residual?: boolean;
}

/** Factura inicial que cobra la empresa, según el plan: un porcentaje, o el IVA del depósito */
export interface FacturaInicial {
  cobra: 'porcentaje' | 'iva';
  pct: number;
  base: string;
  montoEspecifico?: number;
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
  /** Ejecutivo responsable (paso 1 · Datos) */
  ejecutivo?: string;
  /** Paso 1 · Origen: grupo del cliente y si el origen es una empresa (del grupo) o un sindicato */
  grupo?: string;
  origenTipo?: 'Empresa' | 'Sindicato' | undefined;
  origenEmpresa: string;
  origenCuenta: string;
  datosDone: boolean;
  origenDone: boolean;
  estrategias: EstrategiaAgregada[];
  ingresos: Ingreso[];
  comisionistas: Comisionista[];
  /** Comisionista de la orden (código): de su plan con el cliente salen las comisiones */
  comisionista?: string | undefined;
  facturaInicial?: FacturaInicial | undefined;
  traslados?: Partial<Record<NodoTraslado, Traslado>>;
  dispersiones?: Record<string, EstadoDispersion>;
  /** Paso 6: `enviada` cuando el ejecutivo la manda a aprobación; `aprobada` cuando el aprobador o admin la aprueba */
  aprobacion?: { revisados: string[]; aprobada: boolean; fecha?: string; enviada?: boolean; enviadaFecha?: string; /** Lo que rebasaba al aprobarla */ excesos?: Medida[] };
  /** Se continuó aunque el cliente estaba casi en su máximo mensual (lo ve el aprobador al revisar) */
  avisoMaximo?: AvisoMaximo | undefined;
  /** Se continuó aunque la orden rebasa el máximo de una o más empresas (lib/limitesEmpresa) */
  avisoEmpresas?: Medida[] | undefined;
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
const comisionistasEjemplo: Comisionista[] = [
  { id: 1, nombre: 'TOMAS ESQUIVEL', estrategia: 'Transferencia', base: 'Subtotal', pct: 1, canal: 'Transferencia' },
];

export function loadOrden(): Orden | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Orden;
    o.ingresos ??= [];
    o.comisionistas ??= [];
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
  ejecutivo: 'Leonel Operación',
  grupo: 'Grupo Río',
  origenTipo: 'Empresa',
  origenEmpresa: 'Nereo Constructora',
  origenCuenta: 'Santander · **** 9541',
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

/**
 * Las órdenes de las listas son de ejemplo: se abre la de muestra con los datos del renglón que se eligió
 * (número, cliente, ejecutivo, fecha) y con su monto como ingreso, para que los números coincidan con la lista.
 * `enviada`: ya pasó la captura y espera aprobación, así que sus traslados vienen configurados.
 */
export function ordenDeLista(d: { orden: string; cliente: string; monto?: number; moneda?: string; ejecutivo?: string; fecha?: string; enviada?: boolean }): Orden {
  const o = structuredClone(ordenEjemplo);
  o.orden = d.orden;
  o.cliente = d.cliente;
  if (d.moneda) o.moneda = d.moneda;
  if (d.ejecutivo) o.ejecutivo = d.ejecutivo;
  if (d.fecha) {
    o.fecha = d.fecha;
    o.ingresos[0]!.fecha = d.fecha;
  }
  if (d.monto) {
    o.monto = money(d.monto, o.moneda);
    o.ingresos[0]!.monto = d.monto;
  }
  if (d.enviada) {
    const monto = totalDeposito(o);
    const paso = { monto, comisionPct: 0, done: true };
    o.traslados = {
      receptora: { ...paso, empresa: o.origenEmpresa, cuenta: o.origenCuenta, concepto: 'Recepción de recursos' },
      intermediaria: { empresa: '', monto: 0, comisionPct: 0, cuenta: '', concepto: '', done: false, omitido: true },
      pagadora: { ...paso, empresa: 'Enlaces y Distribuidoras Roca', cuenta: 'BANCOOL · Cuenta configurada', concepto: 'Traslado a pagadora' },
    };
    o.aprobacion = { revisados: [], aprobada: false, enviada: true, ...(d.fecha && { enviadaFecha: d.fecha }) };
  }
  return o;
}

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

/** Factura inicial de la empresa: su porcentaje, o el IVA incluido en el depósito */
export const comisionFactura = (f: FacturaInicial | undefined, total: number) => (!f ? 0 : f.cobra === 'iva' ? total - total / (1 + IVA) : comisionDe(f, total));

/** Comisión de la empresa: factura inicial + estrategias */
export const comisionTotal = (o: Orden, total: number) => o.estrategias.reduce((a, e) => a + comisionDe(e, total), comisionFactura(o.facturaInicial, total));

export const comisionComisionistas = (o: Orden, total: number) =>
  (o.comisionistas ?? []).reduce((a, c) => a + comisionDe(c, total), 0);

export const totalDeposito = (o: Orden) => (o.ingresos ?? []).reduce((a, i) => a + i.monto, 0);

/** 2026-11-18 → 18/11/2026 */
export const fechaCorta = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
};

/** Guarda una orden en blanco para ese cliente (fecha de hoy) y abre el paso 1.
 *  Si el cliente ya está casi en su máximo mensual, primero lo advierte y pregunta (el monto se revisa en el paso 1). */
export async function empezarOrden(cliente: string) {
  if (cliente && !(await confirmarMaximo(cliente))) return;
  const uso = cliente ? usoPorNombre(cliente) : null;
  const avisado = casiAlMaximo(uso) ? uso : null;
  const hoy = new Date();
  const fecha = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  saveOrden({
    orden: '',
    cliente,
    tipo: 'Comisión',
    fecha,
    monto: '',
    moneda: 'MXN',
    ejecutivo: '',
    grupo: '',
    origenTipo: 'Empresa',
    origenEmpresa: '',
    origenCuenta: '',
    datosDone: false,
    origenDone: false,
    estrategias: [],
    ingresos: [],
    comisionistas: [],
    ...(avisado && { avisoMaximo: avisoDe(cliente, avisado) }),
  });
  location.href = '/orden';
}

/** Rol de quien usa la app (lo pone el Layout en <html data-rol>) */
export const esEjecutivo = () => (document.documentElement.dataset.rol ?? 'ejecutivo') === 'ejecutivo';

/**
 * Fin de la captura (después de Dispersiones, o de Traslados si no hay dispersiones). Como en NORIA:
 * - el ejecutivo no ve el paso 6: envía la orden a aprobación y ve la pantalla de enviada (/orden-enviada);
 * - el aprobador y el admin siguen al paso 6 para revisarla y aprobarla.
 */
export async function terminarCaptura(o: Orden) {
  if (!esEjecutivo()) {
    saveOrden(o);
    location.href = '/aprobacion';
    return;
  }
  const ok = await confirmar({
    titulo: `¿Enviar la orden ${o.orden} a aprobación?`,
    mensaje: 'Revisa que los datos sean correctos: mientras esté en revisión ya no podrás modificarla.',
    aceptar: 'Enviar a aprobación',
    tono: 'enviar',
    detalle: [
      ['Cliente', o.cliente || '—'],
      ['Total depósito', money(totalDeposito(o), o.moneda)],
      ['Retorno al cliente', money(retornoCliente(o), o.moneda)],
      ['Estrategias', o.estrategias.map((e) => e.label).join(', ') || '—'],
      ...(o.avisoMaximo ? ([['Uso del máximo mensual', `${o.avisoMaximo.pct}%`]] as [string, string][]) : []),
      ...(o.avisoEmpresas?.length ? ([['Rebasan su máximo', [...new Set(o.avisoEmpresas.map((m) => m.empresa))].join(', ')]] as [string, string][]) : []),
    ],
    nota: 'Un aprobador la revisará; te avisaremos en Notificaciones cuando la aprueben o si necesita cambios.',
  });
  if (!ok) return;
  o.aprobacion = { revisados: [], aprobada: false, ...o.aprobacion, enviada: true, enviadaFecha: new Date().toLocaleDateString('en-CA') };
  saveOrden(o);
  location.href = '/orden-enviada';
}
