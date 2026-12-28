/**
 * "Asistente de captura" del plan de comisiones: lee el acuerdo escrito y llena el borrador del plan.
 * Mientras no hay servidor lo resuelve aquí mismo con frases sencillas ("3 % de factura sobre subtotal, 1 % al
 * comisionista; sindicato al 1.5 % sobre el monto"): nada sale del navegador. Lo que no entiende lo dice, no lo supone.
 */
import type { BasePlan, PlanComision } from '../data/clientes';
import { normalizar } from './directorio';

export interface Propuesta {
  plan: PlanComision;
  /** ¿Llenó algo? */
  cambio: boolean;
  avisos: string[];
}
type Estrategia = { k: string; label: string };

const baseDe = (t: string): BasePlan | undefined => (/subtotal/.test(t) ? 'Subtotal' : /\btotal\b|deposito/.test(t) ? 'Total' : /\bmonto\b/.test(t) ? 'Monto específico' : undefined);

export function proponerPlan(texto: string, actual: PlanComision, disponibles: Estrategia[], baseFija: (k: string) => BasePlan | undefined): Propuesta {
  const plan = structuredClone(actual);
  const avisos: string[] = [];
  let cambio = false;
  // "1,5 %" → "1.5 %"; cada idea va separada por coma, punto y coma, punto, renglón o "y 1 %…"
  const partes = texto
    .replace(/(\d),(\d+\s*%)/g, '$1.$2')
    .split(/[;,\n]+|\.(?!\d)|\s+y\s+(?=[^;,]*\d\s*%)/)
    .map((x) => x.trim())
    .filter(Boolean);
  // De qué se habla: se conserva hasta que se nombra otra cosa ("3 % de factura, 1 % al comisionista")
  let tema = '';
  for (const parte of partes) {
    const t = normalizar(parte);
    if (/cadena|retien/.test(t)) {
      avisos.push('Retener toda la comisión en la cadena se activa en los ajustes del cliente, no en el plan.');
      continue;
    }
    const e = disponibles.find((x) => t.includes(normalizar(x.label)) || t.includes(x.k));
    if (/factura/.test(t)) tema = 'factura';
    else if (e) tema = e.k;
    const pct = Number(/(\d+(?:\.\d+)?)\s*%/.exec(t)?.[1] ?? NaN);
    const base = baseDe(t);
    const alCom = /comisionista/.test(t);
    const residual = /residual|\bresto\b/.test(t);
    const iva = tema === 'factura' && !alCom && Number.isNaN(pct) && /\biva\b/.test(t);
    if (!tema || pct > 100 || (Number.isNaN(pct) && !iva && !(residual && tema !== 'factura'))) {
      avisos.push(`Sin entender: “${parte}”.`);
      continue;
    }
    cambio = true;
    if (tema === 'factura') {
      if (iva) Object.assign(plan.factura.empresa, { aplica: true, cobra: 'iva', base: 'Total' });
      else if (alCom) Object.assign(plan.factura.comisionista, { aplica: true, pct, ...(base && { base }) });
      else Object.assign(plan.factura.empresa, { aplica: true, cobra: 'porcentaje', pct, ...(base && { base }) });
      continue;
    }
    const fija = baseFija(tema);
    let fila = plan.estrategias.find((x) => x.k === tema);
    if (!fila) {
      const b = fija ?? 'Total';
      fila = { ...disponibles.find((x) => x.k === tema)!, empresa: { pct: 0, base: b }, isr: 'no', comisionista: { lineas: [{ pct: 0, base: b }], residual: false } };
      plan.estrategias.push(fila);
    }
    if (residual) fila.comisionista.residual = true;
    else if (alCom) fila.comisionista = { residual: false, lineas: [{ pct, base: fija ?? base ?? fila.comisionista.lineas[0]?.base ?? 'Total' }] };
    else fila.empresa = { pct, base: fija ?? base ?? fila.empresa.base };
  }
  return { plan, cambio, avisos: [...new Set(avisos)] };
}

/** El plan en renglones con nombre, para decir qué cambió entre dos versiones */
export function renglones(p: PlanComision): Map<string, string> {
  const c = (x: { pct: number; base: string }) => (x.pct ? `${x.pct}% sobre ${x.base.toLowerCase()}` : 'sin porcentaje');
  const m = new Map<string, string>();
  const f = p.factura;
  m.set('Factura inicial · Empresa', !f.empresa.aplica ? 'no aplica' : f.empresa.cobra === 'iva' ? 'IVA' : c(f.empresa));
  m.set('Factura inicial · Comisionista', f.comisionista.aplica ? c(f.comisionista) : 'no aplica');
  for (const e of p.estrategias) {
    m.set(`${e.label} · Empresa`, `${c(e.empresa)}${e.isr === 'scp' ? ', ISR Matriz SCP' : ''}`);
    m.set(`${e.label} · Comisionista`, e.comisionista.residual ? 'residual del retorno' : e.comisionista.lineas.map(c).join(' + '));
  }
  return m;
}
export function diferencias(antes: PlanComision, ahora: PlanComision): string[] {
  const a = renglones(antes);
  const b = renglones(ahora);
  return [
    ...[...b].filter(([k, v]) => a.get(k) !== v).map(([k, v]) => (a.has(k) ? `${k}: ${a.get(k)} → ${v}` : `${k}: ${v} (nueva)`)),
    ...[...a.keys()].filter((k) => !b.has(k)).map((k) => `${k}: se quita`),
  ];
}
