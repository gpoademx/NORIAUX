/**
 * Bandeja de Pendientes de Tesorería: todo lo que espera una acción, venga de la pantalla que venga.
 * No cambia ningún proceso: solo lee los datos de cada pantalla y lleva a su detalle para actuar.
 */
import { leerPagos, leerEfectivos, leerDivisas, leerFinanciamientos, leerIngresos, leerCustodias } from './almacen';
import { pagosPendientes, porPagar } from '../data/pagos';
import { tipos as tiposEfectivo } from '../data/tesoreria';
import { porConfirmar, pesos } from '../data/divisas';
import { estadoFin, porAprobar, restante, tiposFin } from '../data/financiamientos';

/** Qué hay que hacer. Es el "estado" de la bandeja (filtros y columnas del kanban). */
export type Accion = 'aprobar' | 'pagar' | 'verificar' | 'comprobante' | 'confirmar';
/** De qué pantalla viene */
export type Origen = 'pagos' | 'financiamientos' | 'ingresos' | 'efectivos' | 'divisas' | 'custodia';

export interface Pendiente {
  id: string;
  accion: Accion;
  origen: Origen;
  /** "Orden 00.00.06" */
  titulo: string;
  cliente: string;
  /** Qué hay que hacer, en concreto: "Pagar 2 pagos" */
  que: string;
  monto: number;
  /** Desde cuándo espera (ISO) */
  desde: string;
  /** Detalle en su pantalla */
  href: string;
}

export const acciones: Record<Accion, { nombre: string; plural: string; chip: string; punto: string }> = {
  aprobar: { nombre: 'Por aprobar', plural: 'Por aprobar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  pagar: { nombre: 'Por pagar', plural: 'Por pagar', chip: 'bg-brand/12 text-brand-soft', punto: 'text-brand-soft' },
  verificar: { nombre: 'Por verificar', plural: 'Por verificar', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  comprobante: { nombre: 'Comprobante o VoBo', plural: 'Comprobantes y VoBo', chip: 'bg-violet-line/20 text-violet-fg', punto: 'text-violet-fg' },
  confirmar: { nombre: 'Por confirmar', plural: 'Por confirmar', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
};

export const origenes: Record<Origen, { nombre: string; seccion: string }> = {
  pagos: { nombre: 'Órdenes por pagar', seccion: 'Salidas' },
  financiamientos: { nombre: 'Financiamientos', seccion: 'Salidas' },
  ingresos: { nombre: 'Control de ingresos', seccion: 'Entradas' },
  efectivos: { nombre: 'Efectivos en proceso', seccion: 'Efectivo y divisas' },
  divisas: { nombre: 'Divisas', seccion: 'Efectivo y divisas' },
  custodia: { nombre: 'Custodia', seccion: 'Saldos' },
};

const n = (k: number, uno: string, varios: string) => `${k} ${k === 1 ? uno : varios}`;

export function leerPendientes(): Pendiente[] {
  const lista: Pendiente[] = [];

  for (const o of leerPagos()) {
    const k = pagosPendientes(o);
    if (!k) continue;
    lista.push({
      id: `pagos-${o.orden}`,
      accion: 'pagar',
      origen: 'pagos',
      titulo: `Orden ${o.orden}`,
      cliente: o.cliente,
      que: `Pagar ${n(k, 'pago', 'pagos')}`,
      monto: porPagar(o),
      desde: o.fecha,
      href: `/tesoreria/pagos?orden=${encodeURIComponent(o.orden)}`,
    });
  }

  for (const f of leerFinanciamientos()) {
    const e = estadoFin(f);
    const base = { origen: 'financiamientos' as const, titulo: `Orden ${f.orden}`, cliente: f.cliente, href: `/tesoreria/financiamientos?orden=${encodeURIComponent(f.orden)}` };
    if (e === 'solicitado') {
      lista.push({ ...base, id: `fin-${f.orden}`, accion: 'aprobar', que: 'Aprobar solicitud y asignar sindicato', monto: f.monto, desde: f.creado });
    } else if (e === 'porAprobar') {
      const sin = f.pagos.filter((p) => !p.aprobado);
      lista.push({ ...base, id: `fin-${f.orden}`, accion: 'aprobar', que: `Aprobar ${n(sin.length, 'pago', 'pagos')} de ${tiposFin[f.tipo].toLowerCase()}`, monto: porAprobar(f), desde: sin.map((p) => p.fecha).sort()[0] });
    }
    // Autorizado o con pago parcial: falta registrar pagos por lo que resta
    if ((e === 'autorizado' || e === 'parcial' || e === 'porAprobar') && restante(f) > 0.005) {
      lista.push({ ...base, id: `fin-${f.orden}-pago`, accion: 'pagar', que: `Registrar pago de ${tiposFin[f.tipo].toLowerCase()}`, monto: restante(f), desde: f.creado });
    }
  }

  for (const ef of leerEfectivos()) {
    for (const u of ef.usos) {
      if (u.estado === 'cerrado') continue;
      const vobo = u.estado === 'comprobante';
      lista.push({
        id: `efe-${u.id}`,
        accion: 'comprobante',
        origen: 'efectivos',
        titulo: `Orden ${u.orden}`,
        cliente: ef.cliente,
        que: vobo ? 'Dar VoBo y cerrar la entrega' : `Cargar comprobante · ${tiposEfectivo[ef.tipo].nombre.toLowerCase()}`,
        monto: u.monto,
        desde: (vobo ? u.comprobanteFecha : u.fecha) ?? u.fecha,
        href: `/tesoreria/efectivos?efectivo=${encodeURIComponent(ef.id)}`,
      });
    }
  }

  for (const i of leerIngresos()) {
    if (i.estado !== 'porVerificar') continue;
    lista.push({
      id: `ing-${i.id}`,
      accion: 'verificar',
      origen: 'ingresos',
      titulo: i.factura ? `Factura ${i.factura}` : 'Depósito reportado',
      cliente: i.cliente,
      que: `Verificar depósito contra el banco · ${i.banco}`,
      monto: i.monto,
      desde: i.reportado,
      href: `/tesoreria/ingresos?deposito=${encodeURIComponent(i.id)}`,
    });
  }

  for (const s of leerDivisas()) {
    const k = porConfirmar(s);
    if (!k) continue;
    lista.push({
      id: `div-${s.id}`,
      accion: 'confirmar',
      origen: 'divisas',
      titulo: `Orden ${s.orden}`,
      cliente: s.cliente,
      que: `Confirmar ${n(k, 'operación bancaria', 'operaciones bancarias')}`,
      monto: pesos(s),
      desde: s.fecha,
      href: `/tesoreria/divisas?solicitud=${encodeURIComponent(s.id)}`,
    });
  }

  for (const c of leerCustodias()) {
    if (c.estado !== 'porConciliar') continue;
    lista.push({
      id: `cus-${c.id}`,
      accion: 'confirmar',
      origen: 'custodia',
      titulo: c.para === 'cliente' ? 'Saldo a favor inicial' : 'Custodia de comisionista',
      cliente: c.nombre,
      que: `Conciliar saldo en ${c.custodio}`,
      monto: c.monto,
      desde: c.fecha,
      href: `/tesoreria/custodia?custodia=${encodeURIComponent(c.id)}`,
    });
  }

  return lista;
}
