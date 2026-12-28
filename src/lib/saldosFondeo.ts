/**
 * Saldos a favor que se pueden fondear (Fondos › Fondeos › Nuevo fondeo): los que están en un sindicato.
 * Salen del resguardo de cada cliente y de Fondos › Saldos a favor, menos lo que ya se fondeó. Al anular un fondeo, su
 * monto vuelve a estar disponible (se calcula, no se guarda).
 */
import { clientesDirectorio, type Cliente } from '../data/clientes';
import { saldosAFavorEjemplo, type Cuenta, type Fondeo, type SaldoAFavor } from '../data/fondeos';
import { leerCustodias, leerFondeos } from './almacen';
import { cargarClientes, cargarContrapartes } from './directorioDatos';

type Resguardo = NonNullable<Cliente['resguardoEn']>;
const cent = (n: number) => Math.round(n * 100) / 100;
/** Los clientes guardados antes de existir este dato toman el de ejemplo */
const guardadoEn = (c: Cliente): Resguardo => c.resguardoEn ?? clientesDirectorio.find((x) => x.codigo === c.codigo)?.resguardoEn ?? [];
const idResguardo = (c: Cliente, i: number) => `res:${c.codigo}:${i}`;

export function saldosPorFondear(fondeos: Fondeo[] = leerFondeos()): SaldoAFavor[] {
  const sindicatos = cargarContrapartes().filter((c) => c.tipo === 'sindicato');
  const cuentaDe = (nombre: string): Cuenta | undefined => {
    const c = sindicatos.find((s) => s.nombre === nombre);
    return c && { nombre, banco: c.cuentas[0]?.banco ?? 'Sin cuenta registrada', cuenta: c.cuentas[0]?.clabe ?? '' };
  };
  const todos: SaldoAFavor[] = [...saldosAFavorEjemplo];
  for (const c of cargarClientes())
    guardadoEn(c).forEach((r, i) => {
      const sindicato = r.forma === 'deposito' && r.rol === 'Sindicato' && r.entidad ? cuentaDe(r.entidad) : undefined;
      if (sindicato) todos.push({ id: idResguardo(c, i), para: 'cliente', nombre: c.nombre, tipo: 'Resguardo', sindicato, monto: r.monto, moneda: 'MXN' });
    });
  for (const x of leerCustodias()) {
    const s = x.estado === 'anulado' ? undefined : cuentaDe(x.custodio);
    if (!s) continue;
    // La cuenta se guardó como "Banco · CLABE"
    const [banco, cuenta] = x.cuenta?.split(' · ') ?? [];
    todos.push({ id: `cus:${x.id}`, para: x.para, nombre: x.nombre, tipo: x.origen === 'bancarizacion' ? 'Efectivo bancarizado' : 'Resguardo', sindicato: banco && cuenta ? { ...s, banco, cuenta } : s, monto: x.monto, moneda: 'MXN' });
  }
  return todos.map((s) => ({ ...s, monto: cent(s.monto - usado(s.id, fondeos)) })).filter((s) => s.monto > 0);
}
const usado = (id: string, fondeos: Fondeo[]) => fondeos.filter((f) => f.saldo === id && f.estado === 'activo').reduce((a, f) => a + f.monto, 0);

/** Dónde está el resguardo de un cliente, con lo que sus fondeos ya pasaron a una empresa */
export function resguardoActual(c: Cliente): Resguardo {
  const fondeos = leerFondeos().filter((f) => f.estado === 'activo');
  const lista: Resguardo = [];
  const sumar = (r: Resguardo[number]) => {
    const ya = lista.find((x) => x.forma === r.forma && x.entidad === r.entidad);
    if (ya) ya.monto = cent(ya.monto + r.monto);
    else if (r.monto > 0) lista.push({ ...r });
  };
  guardadoEn(c).forEach((r, i) => {
    const id = idResguardo(c, i);
    sumar({ ...r, monto: cent(r.monto - usado(id, fondeos)) });
    for (const f of fondeos) if (f.saldo === id) sumar({ forma: 'deposito', monto: f.monto, entidad: f.destino.nombre, rol: 'Empresa' });
  });
  return lista;
}
