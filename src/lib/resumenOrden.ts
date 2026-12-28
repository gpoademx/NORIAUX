/**
 * Resumen de la orden: lo que ve el ejecutivo al enviarla a aprobación y el aprobador o admin al aprobarla.
 * Arma lo mismo para una orden de las listas (OrdenReporte) o para la orden que se está capturando (paso 1 a 6).
 * También trae el desglose que usa la flechita de Reportes › Órdenes.
 */
import { gruposDirectorio, contrapartesDirectorio } from '../data/contrapartes';
import { colorEstrategia } from '../data/inicio';
import { ordenesReporte, textoEntrega, type OrdenReporte, type EstatusReporte } from '../data/reportes';
import { comisionDe, comisionComisionistas, comisionFactura, comisionTotal, loadOrden, retornoCliente, saldoNeto, toNum, totalDeposito, type NodoTraslado, type Orden } from './orden';

export const cent = (n: number) => Math.round(n * 100) / 100;
export const grupoPct = (g: string) => gruposDirectorio.find((x) => x.nombre.toLowerCase() === g.toLowerCase())?.comision ?? 1.5;
export const cuentaDe = (empresa: string) => contrapartesDirectorio.find((c) => c.nombre === empresa)?.cuentas.find((x) => x.activa !== false);

/** El desglose que NORIA muestra al abrir la flechita del renglón (Reportes › Órdenes) */
export function desglose(o: OrdenReporte) {
  const subtotal = cent(o.total / 1.16);
  const retorno = cent(o.total - o.comGlobal);
  const cadena = Math.min(o.comEmpresa, cent((subtotal * grupoPct(o.grupo)) / 100));
  const factura = Math.min(o.comEmpresa, cent(subtotal * 0.02));
  const n = o.estrategias.length || 1;
  const porEstrategia = o.estrategias.map((e) => ({ e, monto: cent(retorno / n), empresa: cent((o.comEmpresa - factura) / n), comisionista: cent(o.comComisionistas / n) }));
  const efectivo = o.estrategias.includes('efectivo') ? cent((o.comEmpresa - factura) / n) : 0;
  const repartido = cent(retorno + o.comGlobal);
  return { subtotal, retorno, cadena, factura, porEstrategia, efectivo, repartido, utilidad: cent(o.comEmpresa - cadena), diferencia: cent(o.total - repartido) };
}

export interface Resumen {
  orden: string;
  fecha: string;
  estatus: EstatusReporte;
  /** Fecha en que se aprobó (solo aprobadas) */
  aprobada?: string | undefined;
  /** Es la orden que se está capturando en este navegador (se puede revisar en el paso 6) */
  enProceso: boolean;
  moneda: string;
  cliente: string;
  destino: string;
  grupo: string;
  ejecutivo: string;
  /** Paso 1 · Origen (solo órdenes capturadas en este navegador) */
  origen?: { tipo: string; empresa: string; cuenta: string } | undefined;
  totales: { total: number; subtotal: number; comGlobal: number; comEmpresa: number; comComisionistas: number; retorno: number };
  ingresos: { tipo: string; detalle: string; fecha: string; monto: number }[];
  estrategias: { clave: string; nombre: string; detalle: string; monto: number }[];
  comisionistas: { nombre: string; detalle?: string; monto: number }[];
  recorrido: { de: string; a: string; comision: number; neto: number }[];
  dispersiones: { tipo: string; detalle: string; monto: number }[];
  reparto: [string, number][];
}

const nombreEstrategia = (k: string) => colorEstrategia[k]?.nombre ?? k;

/** Orden de las listas (Reportes, Historial, Inicio…) */
export function deReporte(o: OrdenReporte): Resumen {
  const d = desglose(o);
  const cta = cuentaDe(o.destino);
  let de = o.destino;
  const recorrido = (o.tramos ?? []).map((t) => {
    const r = { de, a: t.empresa, comision: t.comision, neto: t.volumen };
    de = t.empresa;
    return r;
  });
  const resguardo = Math.max(0, cent(d.retorno - o.dispersado));
  const din = (n: number) => new Intl.NumberFormat("es-MX", { style: "currency", currency: o.moneda }).format(n);
  return {
    orden: o.orden,
    fecha: o.fecha,
    estatus: o.estatus,
    aprobada: o.estatus === 'aprobada' ? o.fecha : undefined,
    enProceso: false,
    moneda: o.moneda,
    cliente: o.origen,
    destino: o.destino,
    grupo: o.grupo,
    ejecutivo: o.ejecutivo,
    totales: { total: o.total, subtotal: d.subtotal, comGlobal: o.comGlobal, comEmpresa: o.comEmpresa, comComisionistas: o.comComisionistas, retorno: d.retorno },
    ingresos: [
      {
        tipo: o.entrega === 'Efectivo' ? 'Depósito en efectivo' : 'Transferencia SPEI',
        detalle: `Recibido en ${o.destino}${cta ? ` · ${cta.banco}` : ''}`,
        fecha: o.fecha,
        monto: o.total,
      },
    ],
    estrategias: [
      { clave: '', nombre: 'Factura inicial', detalle: 'Base subtotal', monto: d.factura },
      ...d.porEstrategia.map((x) => ({ clave: x.e, nombre: nombreEstrategia(x.e), detalle: `Empresa ${din(x.empresa)} · Comisionista ${din(x.comisionista)}`, monto: x.monto })),
    ],
    comisionistas: (o.comisionistas ?? []).map((c) => ({ nombre: c.nombre, monto: c.bruto - c.descuentos })),
    recorrido,
    dispersiones: [
      ...(o.dispersado ? [{ tipo: 'Retorno al cliente', detalle: textoEntrega[o.entrega ?? 'Transferencia'], monto: o.dispersado }] : []),
      ...(resguardo ? [{ tipo: 'Resguardo', detalle: 'Queda a favor del cliente', monto: resguardo }] : []),
      { tipo: 'Utilidad restante', detalle: `Se queda en ${de}`, monto: Math.max(0, d.utilidad) },
    ],
    reparto: [
      ['Total de la orden', o.total],
      ['Retorno calculado al cliente', d.retorno],
      ['Comisión grupo / cadena', d.cadena],
      ['Corporativa disponible después de cadena', Math.max(0, d.utilidad)],
      ['Neto de todos los comisionistas', o.comComisionistas],
      ['Comisión efectivo', d.efectivo],
      ['Costos adicionales', o.comAdicionales],
      ['Total repartido', d.repartido],
      ['Diferencia depósito − reparto', d.diferencia],
    ],
  };
}

/** La orden que se está capturando (pasos 1 a 6) */
export function deProceso(o: Orden, ejecutivo: string): Resumen {
  const total = totalDeposito(o) || toNum(o.monto);
  const comEmpresa = cent(comisionTotal(o, total));
  const comComisionistas = cent(comisionComisionistas(o, total));
  const comGlobal = cent(comEmpresa + comComisionistas);
  const retorno = cent(retornoCliente(o));
  const t = o.traslados ?? {};
  let de = o.origenEmpresa;
  const recorrido = (['receptora', 'intermediaria', 'pagadora'] as NodoTraslado[]).flatMap((n) => {
    const tr = t[n];
    if (!tr?.done || tr.omitido) return [];
    if (tr.empresa === de && !tr.comisionPct) return []; // la receptora es la misma empresa de origen: no hubo traslado
    const r = { de, a: tr.empresa, comision: cent((tr.monto * tr.comisionPct) / 100), neto: cent(saldoNeto(tr)) };
    de = tr.empresa;
    return [r];
  });
  const partes = o.partesDispersion ?? [];
  const dispersiones = partes.length
    ? partes.map((p) => ({ tipo: p.tipo === 'retorno' ? 'Retorno al cliente' : 'Utilidad', detalle: p.beneficiario ?? p.comentario ?? '', monto: p.centavos / 100 }))
    : [{ tipo: 'Retorno al cliente', detalle: o.cliente, monto: retorno }];
  const repartido = cent(retorno + comGlobal);
  return {
    orden: o.orden,
    fecha: o.fecha,
    estatus: o.aprobacion?.aprobada ? 'aprobada' : 'pendiente',
    aprobada: o.aprobacion?.aprobada ? o.aprobacion.fecha : undefined,
    enProceso: true,
    moneda: o.moneda,
    cliente: o.cliente,
    destino: o.origenEmpresa,
    grupo: o.grupo ?? '',
    ejecutivo: o.ejecutivo || ejecutivo,
    origen: o.origenEmpresa ? { tipo: o.origenTipo ?? 'Empresa', empresa: o.origenEmpresa, cuenta: o.origenCuenta } : undefined,
    totales: { total, subtotal: cent(total / 1.16), comGlobal, comEmpresa, comComisionistas, retorno },
    ingresos: o.ingresos.map((i) => ({ tipo: i.tipoCorto, detalle: [i.banco, i.referencia].filter(Boolean).join(' · '), fecha: i.fecha, monto: i.monto })),
    estrategias: [
      ...(o.facturaInicial
        ? [{ clave: 'factura', nombre: 'Factura inicial', detalle: o.facturaInicial.cobra === 'iva' ? 'IVA del depósito' : `${o.facturaInicial.pct}% sobre ${o.facturaInicial.base.toLowerCase()}`, monto: cent(comisionFactura(o.facturaInicial, total)) }]
        : []),
      ...o.estrategias.map((e) => ({
      clave: e.k,
      nombre: e.varianteLabel ? `${e.label} · ${e.varianteLabel}` : e.label,
      detalle: `${e.empresa} · ${e.pct}% sobre ${e.base.toLowerCase()}`,
      monto: cent(comisionDe(e, total)),
    }))],
    comisionistas: o.comisionistas.map((c) => ({ nombre: c.nombre, detalle: `${c.estrategia} · ${c.residual ? 'residual del retorno, por definir' : `${c.pct}% sobre ${c.base.toLowerCase()}`}`, monto: cent(comisionDe(c, total)) })),
    recorrido,
    dispersiones,
    reparto: [
      ['Total de la orden', total],
      ['Retorno calculado al cliente', retorno],
      ['Comisión de empresas', comEmpresa],
      ['Neto de todos los comisionistas', comComisionistas],
      ['Total repartido', repartido],
      ['Diferencia depósito − reparto', cent(total - repartido)],
    ],
  };
}

/** Busca la orden: primero la que se captura en este navegador, luego las de las listas */
export function buscarResumen(folio: string | null, ejecutivo: string): Resumen | null {
  const actual = loadOrden();
  if (actual && (!folio || actual.orden === folio)) return deProceso(actual, ejecutivo);
  const o = folio ? ordenesReporte.find((x) => x.orden === folio) : undefined;
  return o ? deReporte(o) : null;
}
