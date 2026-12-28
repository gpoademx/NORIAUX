/** Datos del Directorio guardados en este navegador (mientras no hay servidor). */
import { contrapartesDirectorio, gruposDirectorio, type Contraparte, type Grupo } from '../data/contrapartes';
import { clientesDirectorio, type Cliente } from '../data/clientes';
import { fechaISO } from './exportar';

/** Al guardar, lo que no estaba antes (registro o cuenta) queda con su fecha de alta: la usa Reportes › Metas */
function conAlta<T extends { codigo: string; alta?: string | undefined; cuentas: { clabe: string; alta?: string | undefined }[] }>(lista: T[], antes: T[]): T[] {
  const previos = new Map(antes.map((x) => [x.codigo, x]));
  const hoy = fechaISO();
  return lista.map((x) => {
    const p = previos.get(x.codigo);
    return { ...x, alta: p ? p.alta : (x.alta ?? hoy), cuentas: x.cuentas.map((c) => {
      const pc = p?.cuentas.find((y) => y.clabe === c.clabe);
      return { ...c, alta: pc ? pc.alta : (c.alta ?? hoy) };
    }) };
  });
}

function cargar<T>(clave: string, base: T): T {
  try {
    const s = localStorage.getItem(clave);
    if (s) return JSON.parse(s) as T;
  } catch {}
  return structuredClone(base);
}

const CP = 'flujo:contrapartes:v5';
const GR = 'flujo:grupos:v2';
/** Datos de prueba que siempre aparecen, aunque el navegador ya tenga su propia lista guardada */
function conPrueba<T>(lista: T[], base: T[], clave: (x: T) => string, dePrueba: string[]): T[] {
  for (const k of dePrueba) if (!lista.some((x) => clave(x) === k)) lista.push(structuredClone(base.find((x) => clave(x) === k)!));
  return lista;
}
export const cargarContrapartes = () => conPrueba(cargar<Contraparte[]>(CP, contrapartesDirectorio), contrapartesDirectorio, (c) => c.codigo, ['EMP-09001', 'SIN-09001']);
export const guardarContrapartes = (l: Contraparte[]) => localStorage.setItem(CP, JSON.stringify(conAlta(l, cargarContrapartes())));
export function cargarGrupos(): Grupo[] {
  const l = conPrueba(cargar<Grupo[]>(GR, gruposDirectorio), gruposDirectorio, (g) => g.nombre, ['GRUPO DE PRUEBA']);
  // Los meta-grupos guardados antes de existir la tasa meta toman la comisión que tenía cada grupo miembro
  for (const g of l) if (g.comision == null && g.grupos && !g.tasas) g.tasas = Object.fromEntries(g.grupos.map((n) => [n, l.find((x) => x.nombre === n)?.comision ?? 0]));
  return l;
}
/** ¿La empresa se puede usar con este grupo? Un meta-grupo también usa las empresas de sus grupos miembro */
export const enGrupo = (c: Contraparte, g: Grupo | undefined) => c.tipo === 'empresa' && !!g && !!c.grupo && (c.grupo === g.nombre || (g.comision == null && !!g.grupos?.includes(c.grupo)));
export const guardarGrupos = (l: Grupo[]) => localStorage.setItem(GR, JSON.stringify(l));
export const cargarClientes = () => conPrueba(cargar<Cliente[]>('flujo:clientes:v2', clientesDirectorio), clientesDirectorio, (c) => c.codigo, ['CLI-09001']);
export const guardarClientes = (l: Cliente[]) => localStorage.setItem('flujo:clientes:v2', JSON.stringify(conAlta(l, cargarClientes())));
