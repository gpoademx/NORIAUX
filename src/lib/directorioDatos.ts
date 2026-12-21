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
export const cargarContrapartes = () => cargar<Contraparte[]>(CP, contrapartesDirectorio);
export const guardarContrapartes = (l: Contraparte[]) => localStorage.setItem(CP, JSON.stringify(l));
export const cargarGrupos = () => cargar<Grupo[]>(GR, gruposDirectorio);
export const guardarGrupos = (l: Grupo[]) => localStorage.setItem(GR, JSON.stringify(l));
export const cargarClientes = () => cargar<Cliente[]>('flujo:clientes:v1', clientesDirectorio);
export const guardarClientes = (l: Cliente[]) => localStorage.setItem('flujo:clientes:v1', JSON.stringify(l));
