/**
 * Máximo por empresa: lo que puede recibir por orden, en el mes y en el año (depósitos y traslados).
 * El general se captura en Configuración › Límites de depósito; si la ficha de la empresa tiene el suyo, gana ese.
 * Avisa y deja continuar: no bloquea. Lo usan la ficha de la empresa, los pasos 1 y 4 de la orden, la aprobación
 * y el Historial de cambios.
 */
import { contrapartesDirectorio, type Contraparte } from '../data/contrapartes';
import { ordenesReporte } from '../data/reportes';
import { mxn } from '../data/inicio';
import type { Cambio } from '../data/historial';
import { cargarContrapartes } from './directorioDatos';
import { leerConfigLimites } from './configuracion';
import { confirmar, type Medidor, type OpcionesConfirmar } from './confirmar';
import { CASI, casiAlMaximo, enPesos, medidorUso, pctTexto, textoUso, type UsoMensual } from './ingresoMaximo';
import type { Orden } from './orden';

export type ClaveLimite = 'operacion' | 'mensual' | 'anual';
export const clavesLimite: ClaveLimite[] = ['operacion', 'mensual', 'anual'];
export const nombreLimite: Record<ClaveLimite, string> = { operacion: 'por orden', mensual: 'mensual', anual: 'anual' };

export interface LimiteVigente {
  /** null = sin máximo */
  monto: number | null;
  origen: 'general' | 'especifico' | 'ninguno';
}

/** Lo recibido por una empresa contra uno de sus máximos; `nuevo` es lo que agrega la orden */
export interface Medida {
  empresa: string;
  limite: ClaveLimite;
  origen: 'general' | 'especifico';
  tope: number;
  antes: number;
  nuevo: number;
  pct: number;
}

/** Las empresas guardadas antes de existir el dato toman el de ejemplo */
export const limitesPropios = (c: Contraparte) => c.limites ?? contrapartesDirectorio.find((x) => x.codigo === c.codigo)?.limites ?? {};

export function limitesDe(c: Contraparte | undefined): Record<ClaveLimite, LimiteVigente> {
  const general = leerConfigLimites();
  const propios = c ? limitesPropios(c) : {};
  const vigente = (k: ClaveLimite): LimiteVigente => {
    if (propios[k]) return { monto: propios[k], origen: 'especifico' };
    return general[k] ? { monto: general[k], origen: 'general' } : { monto: null, origen: 'ninguno' };
  };
  return { operacion: vigente('operacion'), mensual: vigente('mensual'), anual: vigente('anual') };
}

/** Lo que la empresa ya recibió en el mes y en el año, sin canceladas ni rechazadas (ni la orden que se revisa) */
export function recibidoEmpresa(nombre: string, sinOrden = '', hoy = new Date()) {
  const anio = String(hoy.getFullYear());
  const mes = `${anio}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
  const r = { mensual: 0, anual: 0 };
  for (const o of ordenesReporte) {
    if (!o.fecha.startsWith(anio) || o.estatus === 'cancelado' || o.estatus === 'rechazada' || (sinOrden && o.orden === sinOrden)) continue;
    const monto = (o.destino === nombre ? o.total : 0) + (o.tramos ?? []).reduce((a, t) => a + (t.empresa === nombre ? t.volumen : 0), 0);
    if (!monto) continue;
    r.anual += enPesos(monto, o.moneda);
    if (o.fecha.startsWith(mes)) r.mensual += enPesos(monto, o.moneda);
  }
  return r;
}

/** Cada máximo capturado de la empresa con su uso, contando `monto` (en pesos) de la orden */
export function medidasEmpresa(nombre: string, monto = 0, sinOrden = '', c = cargarContrapartes().find((x) => x.nombre === nombre)): Medida[] {
  if (!nombre || (c && c.tipo !== 'empresa')) return [];
  const limites = limitesDe(c);
  const recibido = recibidoEmpresa(nombre, sinOrden);
  return clavesLimite.flatMap((k) => {
    const { monto: tope, origen } = limites[k];
    if (!tope || origen === 'ninguno') return [];
    const antes = k === 'operacion' ? 0 : recibido[k];
    return [{ empresa: nombre, limite: k, origen, tope, antes, nuevo: monto, pct: ((antes + monto) / tope) * 100 }];
  });
}

export const excede = (m: Medida) => m.antes + m.nuevo - m.tope;
/** Desde qué porcentaje la barra se pone amarilla: el primer aviso de Configuración o, si no hay, 90 % */
export const umbralAviso = () => leerConfigLimites().avisos[0] ?? CASI;

/** Lo que recibe cada empresa con la orden, en pesos. En el paso 1 solo cuenta la que recibe el depósito. */
function empresasDeOrden(o: Orden, soloOrigen: boolean) {
  const montos = new Map<string, number>();
  const suma = (empresa: string, monto: number) => empresa && montos.set(empresa, (montos.get(empresa) ?? 0) + enPesos(monto, o.moneda));
  const t = soloOrigen ? {} : (o.traslados ?? {});
  if (t.receptora?.done) suma(t.receptora.empresa, t.receptora.monto);
  else suma(o.origenEmpresa, (o.ingresos ?? []).reduce((a, i) => a + i.monto, 0));
  for (const n of [t.intermediaria, t.pagadora]) if (n?.done && !n.omitido) suma(n.empresa, n.monto);
  return montos;
}

export function medidasOrden(o: Orden, soloOrigen = false): Medida[] {
  const todas = cargarContrapartes();
  return [...empresasDeOrden(o, soloOrigen)].flatMap(([nombre, monto]) => medidasEmpresa(nombre, monto, o.orden, todas.find((c) => c.nombre === nombre)));
}
/** Los máximos que se rebasan con la orden, del más al menos excedido */
export const excesosOrden = (o: Orden, soloOrigen = false) =>
  medidasOrden(o, soloOrigen)
    .filter((m) => m.pct > 100)
    .sort((a, b) => b.pct - a.pct);

const firma = (m: Medida) => `${m.empresa}|${m.limite}|${m.tope}|${Math.round((m.antes + m.nuevo) * 100)}`;
/** ¿Ya se avisó de todos estos excesos, con los mismos montos? */
export const yaAvisados = (excesos: Medida[], previos: Medida[] = []) => excesos.every((m) => previos.some((p) => firma(p) === firma(m)));

const cuantas = (excesos: Medida[]) => new Set(excesos.map((m) => m.empresa)).size;
export function textoExcesos(excesos: Medida[]) {
  const n = cuantas(excesos);
  return {
    titulo: n === 1 ? 'Esta orden rebasa el máximo de una empresa' : `Esta orden rebasa el máximo de ${n} empresas`,
    frase: n === 1 ? `${excesos[0]!.empresa} recibiría más de lo permitido.` : 'Estas empresas recibirían más de lo permitido.',
  };
}
/** "EMPRESA · mensual (general)" → "Excede por $1,000.00" */
export const filasExcesos = (excesos: Medida[]) =>
  excesos.map((m): [string, string] => [`${m.empresa} · máximo ${nombreLimite[m.limite]} ${m.origen === 'general' ? 'general' : 'específico'}`, `Excede\u00a0por\u00a0${mxn(excede(m))}`]); // sin partirse en dos líneas

export function medidorEmpresa(m: Medida): Medidor {
  const sobra = -excede(m);
  return {
    valor: pctTexto(m.pct),
    valorNota: `del máximo ${nombreLimite[m.limite]}, con esta orden`,
    chip: sobra < 0 ? `Excede por ${mxn(-sobra)}` : `Quedan ${mxn(sobra)}`,
    critico: m.pct > 100,
    base: m.antes,
    nuevo: m.nuevo,
    tope: m.tope,
    leyenda: {
      ...(m.limite === 'operacion' ? {} : { base: ['Ya recibió', mxn(m.antes)] as [string, string] }),
      nuevo: ['Esta orden', mxn(m.nuevo)],
      tope: ['Máximo', mxn(m.tope)],
    },
  };
}

/** Una sola ventana para el máximo del cliente y el de las empresas; null si no hay nada que avisar */
export function avisoMaximos(cliente: string, uso: UsoMensual | null, excesos: Medida[]): Pick<OpcionesConfirmar, 'titulo' | 'mensaje' | 'medidor' | 'detalle'> | null {
  const delCliente = casiAlMaximo(uso) ? uso : null;
  if (!delCliente && !excesos.length) return null;
  const c = delCliente && textoUso(cliente, delCliente);
  const e = excesos.length ? textoExcesos(excesos) : null;
  return {
    titulo: c && e ? `Esta orden llega al máximo del cliente y de ${cuantas(excesos) === 1 ? 'una empresa' : `${cuantas(excesos)} empresas`}` : (c ?? e)!.titulo,
    mensaje: [c?.frase, e?.frase].filter(Boolean).join(' '),
    medidor: delCliente ? medidorUso(delCliente) : medidorEmpresa(excesos[0]!),
    // Con un solo exceso el medidor ya dice cuánto
    detalle: excesos.length > 1 || delCliente ? filasExcesos(excesos) : [],
  };
}

export async function confirmarMaximos(cliente: string, uso: UsoMensual | null, excesos: Medida[]): Promise<boolean> {
  const aviso = avisoMaximos(cliente, uso, excesos);
  if (!aviso) return true;
  return confirmar({ ...aviso, aceptar: 'Continuar con la orden', tono: 'aviso', nota: 'Si continúas, el aprobador verá esta alerta al revisar la orden.' });
}

// ---------- Historial: quién aprobó una orden excedida ----------
const HISTORIAL = 'flujo:historial:v1';
export function cambiosGuardados(): Cambio[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORIAL) ?? '[]') as Cambio[];
  } catch {
    return [];
  }
}
export function registrarAprobacionExcedida(orden: string, quien: { nombre: string; email: string }, excesos: Medida[]) {
  const ahora = new Date();
  // Fecha y hora locales, como las demás del historial
  const fecha = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
  const cambio: Cambio = {
    id: `x-${ahora.getTime()}`,
    fecha,
    actor: quien.email,
    accion: 'modificar',
    tipo: 'purchase_orders',
    entidad: orden,
    ruta: `/api/v1/purchase-orders/${orden}/approve`,
    version: 'v2.0.146',
    exceso: { orden, aprobo: quien.nombre, filas: filasExcesos(excesos) },
  };
  localStorage.setItem(HISTORIAL, JSON.stringify([...cambiosGuardados(), cambio]));
}
