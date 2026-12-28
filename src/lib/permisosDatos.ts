/** Usuarios, invitaciones y departamentos de Permisos, guardados en este navegador (mientras no hay servidor). */
import { nombreActual } from './sesion';
import { usuariosEjemplo, invitadosEjemplo, departamentos, permisosDepartamento, nivelesDepartamento, type Usuario, type Invitacion, type Mapa } from '../data/permisos';
import { normalizar } from './directorio';
import { auditoriaPermisos, type EntradaAuditoria, type Categoria } from '../data/auditoriaPermisos';

function leer<T>(clave: string, base: T): T {
  try {
    const s = localStorage.getItem(clave);
    if (s) return JSON.parse(s) as T;
  } catch {}
  return structuredClone(base);
}
const USUARIOS = 'flujo:permisos:v3';
const INVITADOS = 'flujo:invitados:v1';
export const leerUsuarios = () => leer<Usuario[]>(USUARIOS, usuariosEjemplo);
export const guardarUsuarios = (l: Usuario[]) => localStorage.setItem(USUARIOS, JSON.stringify(l));
export const leerInvitados = () => leer<Invitacion[]>(INVITADOS, invitadosEjemplo);
export const guardarInvitados = (l: Invitacion[]) => {
  localStorage.setItem(INVITADOS, JSON.stringify(l));
  document.dispatchEvent(new CustomEvent('flujo:invitados'));
};

/** Identificador del departamento, generado a partir del nombre (como en NORIA) */
export const identificador = (nombre: string) => normalizar(nombre.trim()).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export interface DepartamentoGuardado {
  nombre: string;
  clave: string;
  /** Un solo juego de permisos para todo el departamento (en NORIA: "no tiene niveles") */
  permisos: Mapa;
  /** Si tiene niveles (Ejecutivo, Coordinador…), cada uno con sus permisos; entonces `permisos` no se usa */
  niveles?: { nombre: string; permisos: Mapa }[];
}
const DEPARTAMENTOS = 'flujo:departamentos:v2';
export const leerDepartamentos = () =>
  leer<DepartamentoGuardado[]>(
    DEPARTAMENTOS,
    departamentos.map((n) => {
      const niveles = nivelesDepartamento[n];
      return { nombre: n, clave: identificador(n), permisos: permisosDepartamento[n], ...(niveles && { niveles: Object.entries(niveles).map(([nombre, permisos]) => ({ nombre, permisos })) }) };
    }),
  );
/** Permisos de un departamento en un nivel (o los únicos que tiene) */
export const permisosDe = (d: DepartamentoGuardado, nivel = ''): Mapa => (d.niveles ? (d.niveles.find((x) => x.nombre === nivel) ?? d.niveles[0]).permisos : d.permisos);
export const guardarDepartamentos = (l: DepartamentoGuardado[]) => {
  localStorage.setItem(DEPARTAMENTOS, JSON.stringify(l));
  document.dispatchEvent(new CustomEvent('flujo:departamentos'));
};
/** Permisos que de verdad tiene un usuario: los propios o los de su departamento */
export function efectivos(u: Usuario, deptos = leerDepartamentos()): Mapa {
  if (u.personalizados) return u.personalizados;
  const d = deptos.find((x) => x.nombre === u.departamento);
  return d ? permisosDe(d, u.rol) : {};
}

/** Auditoría de Permisos: lo que se cambia aquí se suma a las entradas de ejemplo */
const AUDITORIA = 'flujo:auditoria-permisos:v1';
export const leerAuditoria = (): EntradaAuditoria[] => [...leer<EntradaAuditoria[]>(AUDITORIA, []), ...auditoriaPermisos];
export function registrar(categoria: Categoria, accion: string, objetivo: string, detalle = '') {
  const l = leer<EntradaAuditoria[]>(AUDITORIA, []);
  const d = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  const fecha = `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
  l.unshift({ id: `r${Date.now()}${l.length}`, fecha, categoria, accion, objetivo, detalle, por: nombreActual() });
  localStorage.setItem(AUDITORIA, JSON.stringify(l));
  document.dispatchEvent(new CustomEvent('flujo:auditoria-permisos'));
}
/** Texto del cambio de un permiso, como lo guarda NORIA */
export const detallePermiso = (modulo: string, permiso: string, antes: boolean, despues: boolean) => `Módulo: ${modulo} | ${permiso}: ${antes} → ${despues}`;
