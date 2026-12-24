/** Datos del Directorio guardados en este navegador (mientras no hay servidor). */
import { contrapartesDirectorio, gruposDirectorio, type Contraparte, type Grupo } from '../data/contrapartes';
import { clientesDirectorio, type Cliente } from '../data/clientes';

function cargar<T>(clave: string, base: T): T {
  try {
    const s = localStorage.getItem(clave);
    if (s) return JSON.parse(s) as T;
  } catch {}
  return structuredClone(base);
}

const CP = 'flujo:contrapartes:v4';
const GR = 'flujo:grupos:v1';
/** Datos de prueba que siempre aparecen, aunque el navegador ya tenga su propia lista guardada */
function conPrueba<T>(lista: T[], base: T[], clave: (x: T) => string, dePrueba: string[]): T[] {
  for (const k of dePrueba) if (!lista.some((x) => clave(x) === k)) lista.push(structuredClone(base.find((x) => clave(x) === k)!));
  return lista;
}
export const cargarContrapartes = () => conPrueba(cargar<Contraparte[]>(CP, contrapartesDirectorio), contrapartesDirectorio, (c) => c.codigo, ['EMP-09001', 'SIN-09001']);
export const guardarContrapartes = (l: Contraparte[]) => localStorage.setItem(CP, JSON.stringify(l));
export const cargarGrupos = () => conPrueba(cargar<Grupo[]>(GR, gruposDirectorio), gruposDirectorio, (g) => g.nombre, ['GRUPO DE PRUEBA']);
export const guardarGrupos = (l: Grupo[]) => localStorage.setItem(GR, JSON.stringify(l));
export const cargarClientes = () => conPrueba(cargar<Cliente[]>('flujo:clientes:v1', clientesDirectorio), clientesDirectorio, (c) => c.codigo, ['CLI-09001']);
export const guardarClientes = (l: Cliente[]) => localStorage.setItem('flujo:clientes:v1', JSON.stringify(l));
