/**
 * La orden toma sola las comisiones del plan del cliente con su comisionista (Directorio › Comisiones y cargos).
 * - Paso 2: al elegir una estrategia se llenan su porcentaje y su base (lo que cobra la empresa); se pueden ajustar.
 * - Paso 3: la factura inicial y lo que cobra el comisionista por cada estrategia agregada.
 * Mientras se captura, lo que vino del plan se mantiene al día; lo ajustado a mano no se toca. Una orden ya enviada no cambia.
 */
import type { CobroPlan, PlanComision } from '../data/clientes';
import { cargarClientes, cargarContrapartes, cargarGrupos } from './directorioDatos';
import { IVA, type Comisionista, type EstrategiaAgregada, type Orden } from './orden';

export interface ConPlan {
  codigo: string;
  nombre: string;
  plan?: PlanComision | undefined;
}

/** Comisionistas activos vinculados al cliente de la orden */
export function comisionistasDe(cliente: string): ConPlan[] {
  const todos = cargarContrapartes().filter((c) => c.tipo === 'comisionista' && c.activo);
  return (cargarClientes().find((c) => c.nombre === cliente)?.comisionistas ?? []).flatMap((v) => {
    const c = todos.find((x) => x.codigo === v.codigo);
    return c ? [{ codigo: c.codigo, nombre: c.nombre, plan: v.plan }] : [];
  });
}

/** El de la orden: el elegido; si no hay, el primero que tenga plan */
export function comisionistaDe(o: Orden): ConPlan | undefined {
  const l = comisionistasDe(o.cliente);
  return l.find((c) => c.codigo === o.comisionista) ?? l.find((c) => c.plan) ?? l[0];
}

export const cobroEmpresa = (plan: PlanComision | undefined, k: string): CobroPlan | undefined => plan?.estrategias.find((e) => e.k === k)?.empresa;

/**
 * El mínimo lo exige cada orden (regla TC-CP-158): la factura inicial no puede quedar debajo de la comisión del grupo
 * elegido, salvo que el cliente lo permita. La comisión por IVA cuenta como la tasa de IVA. undefined = está bien.
 */
export function debajoDelGrupo(o: Orden): { grupo: string; comision: number } | undefined {
  const f = o.facturaInicial;
  if (!f || cargarClientes().find((c) => c.nombre === o.cliente)?.comisionDebajo) return;
  const grupos = cargarGrupos();
  const g = grupos.find((x) => x.nombre === o.grupo);
  if (!g) return;
  let { nombre: grupo, comision } = g;
  // Meta-grupo: se usa la tasa meta del grupo de la empresa
  if (comision === null) {
    const suyo = cargarContrapartes().find((c) => c.tipo === 'empresa' && c.nombre === o.origenEmpresa)?.grupo;
    if (!suyo || !g.grupos?.includes(suyo)) return;
    comision = g.tasas?.[suyo] ?? 0;
    grupo = `${g.nombre} para ${suyo}`;
  }
  const pct = f.cobra === 'iva' ? IVA * 100 : f.pct;
  return comision && pct < comision ? { grupo, comision } : undefined;
}

export const enCaptura = (o: Orden) => !o.aprobacion?.enviada && !o.aprobacion?.aprobada;

/** ¿Le falta el monto sobre el que se calcula? */
export const faltaMonto = (c: { base: string; montoEspecifico?: number | undefined; montoBase?: number | undefined; residual?: boolean | undefined }) =>
  !c.residual && c.base === 'Monto específico' && !((c.montoEspecifico ?? c.montoBase ?? 0) > 0);

/** Pone en la orden lo que dice el plan. Cambia `o`; quien llama la guarda. */
export function aplicarPlan(o: Orden) {
  if (!enCaptura(o)) return;
  const com = comisionistaDe(o);
  const plan = com?.plan;
  o.comisionista = com?.codigo;

  // Empresa · estrategias que venían del plan
  for (const e of o.estrategias) {
    if (!e.delPlan) continue;
    const c = cobroEmpresa(plan, e.k);
    if (c) ponerCobro(e, c);
    else delete e.delPlan; // ya no está en el plan: se queda como estaba
  }

  // Empresa · factura inicial
  const f = plan?.factura.empresa;
  const montoFactura = o.facturaInicial?.montoEspecifico;
  o.facturaInicial = f?.aplica ? { cobra: f.cobra, pct: f.pct, base: f.base, ...(montoFactura && { montoEspecifico: montoFactura }) } : undefined;

  // Comisionista · factura inicial y cada línea de las estrategias agregadas. Se conservan canal y montos ya capturados
  const antes = new Map(o.comisionistas.filter((c) => c.codigo === com?.codigo).map((c) => [c.clave, c]));
  const filas: Comisionista[] = [];
  const agregar = (clave: string, estrategia: string, c: CobroPlan, monto?: number, residual = false) => {
    const previo = antes.get(clave);
    const montoEspecifico = monto ?? previo?.montoEspecifico;
    filas.push({
      id: filas.length + 1,
      clave,
      codigo: com!.codigo,
      nombre: com!.nombre,
      estrategia,
      base: residual ? 'Residual del retorno' : c.base,
      pct: residual ? 0 : c.pct,
      canal: previo?.canal ?? '',
      ...(residual && { residual }),
      ...(!residual && c.base === 'Monto específico' && montoEspecifico && { montoEspecifico }),
    });
  };
  if (plan?.factura.comisionista.aplica) agregar('factura', 'Factura inicial', plan.factura.comisionista);
  for (const e of o.estrategias) {
    const c = plan?.estrategias.find((x) => x.k === e.k)?.comisionista;
    if (!c) continue;
    if (c.residual) agregar(`${e.id}:r`, e.label, { pct: 0, base: 'Total' }, undefined, true);
    // Mismo monto específico que la estrategia, si lo tiene
    else c.lineas.forEach((l, i) => l.pct > 0 && agregar(`${e.id}:${i}`, e.label, l, e.montoEspecifico));
  }
  o.comisionistas = filas;
}

function ponerCobro(e: EstrategiaAgregada, c: CobroPlan) {
  e.pct = c.pct;
  if (e.base === c.base) return;
  e.base = c.base;
  if (c.base !== 'Monto específico') delete e.montoEspecifico;
}
