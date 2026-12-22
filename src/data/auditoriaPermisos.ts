/**
 * Auditoría de Permisos (en NORIA: "Administración de Permisos" → pestaña "Auditoría", 200 entradas).
 * Las primeras 8 son las que se ven en NORIA; las demás (hasta 200) son de ejemplo con las mismas formas:
 * categoría (Departamento / Usuario / Invitación), acción, objetivo, detalle y quién lo hizo.
 */
import { usuariosEjemplo } from './permisos';

export type Categoria = 'departamento' | 'usuario' | 'invitacion';
export const categorias: Record<Categoria, { nombre: string; chip: string; punto: string }> = {
  departamento: { nombre: 'Departamento', chip: 'bg-sky/10 text-sky-fg', punto: 'bg-sky-fg' },
  usuario: { nombre: 'Usuario', chip: 'bg-violet-bg text-violet-fg', punto: 'bg-violet-fg' },
  invitacion: { nombre: 'Invitación', chip: 'bg-warn/10 text-warn-fg', punto: 'bg-warn-fg' },
};

export interface EntradaAuditoria {
  id: string;
  fecha: string;
  categoria: Categoria;
  accion: string;
  objetivo: string;
  /** Como lo guarda NORIA: partes separadas por " | ", cambios como "Ver: false → true" */
  detalle: string;
  por: string;
}

const noria: EntradaAuditoria[] = [
  { id: 'a001', fecha: '2026-11-26T20:43:00', categoria: 'departamento', accion: 'Departamento creado', objetivo: 'Nóminas', detalle: 'Permisos copiados de Operaciones', por: 'Leonel Rojas' },
  { id: 'a002', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Firmar autorizaciones (administración) | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a003', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Eliminar pago de financiamiento | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a004', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Aprobar bancarización de efectivo | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a005', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Eliminar pago de financiamiento | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a006', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Aprobar solicitud de financiamiento | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a007', fecha: '2026-11-13T11:33:00', categoria: 'departamento', accion: 'Permiso "Ver" activado', objetivo: 'Operaciones · Coordinador', detalle: 'Módulo: Aprobar pago de financiamiento | Ver: false → true', por: 'Leonel Rojas' },
  { id: 'a008', fecha: '2026-11-13T11:32:00', categoria: 'usuario', accion: 'Cambiado a herencia de departamento', objetivo: 'Joel Cárdenas', detalle: 'Departamento: Operaciones', por: 'Leonel Rojas' },
];

// ---------- Ejemplos con la misma forma ----------
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const uno = <T,>(l: readonly T[]) => l[Math.floor(azar() * l.length)];
const modulosNoria = [
  'Firmar autorizaciones (administración)', 'Eliminar pago de financiamiento', 'Aprobar bancarización de efectivo', 'Aprobar solicitud de financiamiento',
  'Aprobar pago de financiamiento', 'Órdenes', 'Clientes', 'Empresas', 'Divisas', 'Tesorería', 'Fondeos', 'Facturación CFDI', 'Conciliación bancaria', 'Reportes',
];
const deptos = ['Operaciones · Coordinador', 'Operaciones · Ejecutivo', 'Tesorería', 'Administración', 'Dirección', 'Contabilidad'];
const permisos = ['Ver', 'Crear', 'Editar', 'Eliminar'];
const personas = usuariosEjemplo.map((u) => u.nombre);
const quien = () => (azar() < 0.75 ? 'Leonel Rojas' : 'Valentina Ortega');

function ejemplo(fecha: Date): Omit<EntradaAuditoria, 'id' | 'fecha'> {
  const r = azar();
  if (r < 0.55) {
    const p = uno(permisos);
    const on = azar() < 0.7;
    return { categoria: 'departamento', accion: `Permiso "${p}" ${on ? 'activado' : 'desactivado'}`, objetivo: uno(deptos), detalle: `Módulo: ${uno(modulosNoria)} | ${p}: ${!on} → ${on}`, por: quien() };
  }
  if (r < 0.82) {
    const u = uno(usuariosEjemplo);
    const t = azar();
    if (t < 0.3) {
      const p = uno(permisos);
      const on = azar() < 0.7;
      return { categoria: 'usuario', accion: `Permiso "${p}" ${on ? 'activado' : 'desactivado'}`, objetivo: u.nombre, detalle: `Módulo: ${uno(modulosNoria)} | ${p}: ${!on} → ${on}`, por: quien() };
    }
    if (t < 0.5) return { categoria: 'usuario', accion: 'Cambiado a herencia de departamento', objetivo: u.nombre, detalle: `Departamento: ${u.departamento}`, por: quien() };
    if (t < 0.7) return { categoria: 'usuario', accion: 'Cambiado a permisos personalizados', objetivo: u.nombre, detalle: `Departamento: ${u.departamento}`, por: quien() };
    if (t < 0.82) return { categoria: 'usuario', accion: 'Contraseña cambiada', objetivo: u.nombre, detalle: '', por: quien() };
    if (t < 0.92) return { categoria: 'usuario', accion: 'Usuario actualizado', objetivo: u.nombre, detalle: `Rol: ${u.rol}`, por: quien() };
    return { categoria: 'usuario', accion: 'Usuario activado', objetivo: u.nombre, detalle: 'Activo: false → true', por: quien() };
  }
  const nombre = uno(personas);
  const correo = `${nombre.split(' ')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}${fecha.getDate()}@noria-demo.mx`;
  return azar() < 0.6
    ? { categoria: 'invitacion', accion: 'Invitación enviada', objetivo: correo, detalle: `Nombre: ${nombre}`, por: quien() }
    : { categoria: 'invitacion', accion: 'Invitación reenviada', objetivo: correo, detalle: `Nombre: ${nombre}`, por: quien() };
}

const dos = (n: number) => String(n).padStart(2, '0');
const local = (f: Date) => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}T${dos(f.getHours())}:${dos(f.getMinutes())}:00`;
const ejemplos: EntradaAuditoria[] = [];
let t = new Date('2026-11-13T11:31:00').getTime();
for (let i = 0; i < 200 - noria.length; i++) {
  // Ráfagas de cambios el mismo rato, separadas por días
  t -= azar() < 0.8 ? Math.round(azar() * 3) * 6e4 : Math.round(1 + azar() * 3) * 864e5 + Math.round(azar() * 8) * 36e5;
  const f = new Date(t);
  const h = f.getHours();
  if (h < 8 || h > 20) f.setHours(9 + (h % 9));
  ejemplos.push({ id: `e${String(i).padStart(3, '0')}`, fecha: local(f), ...ejemplo(f) });
}

export const auditoriaPermisos: EntradaAuditoria[] = [...noria, ...ejemplos];
