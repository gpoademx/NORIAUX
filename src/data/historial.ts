/**
 * Historial de cambios: registro de todas las operaciones realizadas en el sistema.
 * Las primeras 18 son las que se ven en NORIA (21/12/2026, 11:38–11:39 a.m.); los ID y rutas completos
 * se completaron porque en la captura salen cortados. Las de días anteriores son de ejemplo.
 */
export type Accion = 'crear' | 'modificar' | 'eliminar';

export interface Cambio {
  id: string;
  fecha: string;
  actor: string;
  accion: Accion;
  /** Tipo de entidad, como lo guarda el sistema (purchase_orders, financing_processes…) */
  tipo: string;
  entidad: string;
  ruta: string;
  version: string;
  /** Se aprobó una orden que rebasa el máximo de una empresa: quién la aprobó y por cuánto se pasa cada una */
  exceso?: { orden: string; aprobo: string; filas: [string, string][] };
}

export const acciones: Record<Accion, { nombre: string; plural: string; chip: string; punto: string; metodo: string }> = {
  crear: { nombre: 'Crear', plural: 'Crear', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok', metodo: 'POST' },
  modificar: { nombre: 'Modificar', plural: 'Modificar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn', metodo: 'PATCH' },
  eliminar: { nombre: 'Eliminar', plural: 'Eliminar', chip: 'bg-danger/10 text-danger-fg', punto: 'text-danger', metodo: 'DELETE' },
};

/** Nombre en español de cada tipo de entidad, para leerlo sin conocer el sistema */
export const tiposEntidad: Record<string, string> = {
  purchase_orders: 'Órdenes',
  'purchase-orders': 'Órdenes',
  financing_processes: 'Financiamientos',
  entities: 'Directorio',
  treasury_payments: 'Pagos de tesorería',
  cash_operations: 'Efectivos',
  bank_movements: 'Conciliación bancaria',
  users: 'Usuarios',
};

const SIS = 'sistemas@noria-demo.mx';
const OC = '68629783-3de5-4fe3-9a41-7c0d2b6e5f18';
const FIN = 'e41d044d-73ba-4f02-8c6e-1b9a3d7f4c25';
const V = 'v2.0.146';
type Fila = [string, Accion, string, string, string];
const noria: Fila[] = [
  ['11:39:52', 'modificar', 'purchase_orders', OC, `/rest/v1/purchase_orders/${OC}`],
  ['11:39:40', 'crear', 'purchase-orders', OC, `/api/v1/purchase-orders/${OC}/events`],
  ['11:39:31', 'crear', 'purchase-orders', OC, `/api/v1/purchase-orders/${OC}/events`],
  ['11:39:05', 'crear', 'purchase-orders', OC, `/api/v1/purchase-orders/${OC}/events`],
  ['11:38:58', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:51', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:47', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:40', 'modificar', 'purchase_orders', OC, `/rest/v1/purchase_orders/${OC}`],
  ['11:38:36', 'modificar', 'financing_processes', FIN, `/rest/v1/financing_processes/${FIN}`],
  ['11:38:30', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:26', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:21', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:17', 'modificar', 'purchase_orders', OC, `/rest/v1/purchase_orders/${OC}`],
  ['11:38:12', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:09', 'crear', 'purchase-orders', OC, `/api/v1/purchase-orders/${OC}/events`],
  ['11:38:05', 'crear', 'purchase-orders', 'ledger', '/api/v1/purchase-orders/ledger/repair-missing-entries'],
  ['11:38:02', 'crear', 'financing_processes', '', '/rest/v1/financing_processes'],
  ['11:38:00', 'modificar', 'purchase_orders', OC, `/rest/v1/purchase_orders/${OC}`],
];

// ---------- De ejemplo: días anteriores ----------
function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const r = azar(146);
const uuid = () => [8, 4, 4, 4, 12].map((n) => Array.from({ length: n }, () => Math.floor(r() * 16).toString(16)).join('')).join('-');
const actores = [SIS, 'operacion@noria-demo.mx', 'tesoreria@noria-demo.mx'];
const plantillas: { tipo: string; ruta: (id: string) => string; acciones: Accion[] }[] = [
  { tipo: 'purchase_orders', ruta: (id) => `/rest/v1/purchase_orders/${id}`, acciones: ['crear', 'modificar', 'modificar'] },
  { tipo: 'financing_processes', ruta: (id) => `/rest/v1/financing_processes/${id}`, acciones: ['crear', 'modificar'] },
  { tipo: 'entities', ruta: (id) => `/rest/v1/entities/${id}`, acciones: ['crear', 'modificar', 'eliminar'] },
  { tipo: 'treasury_payments', ruta: (id) => `/api/v1/treasury/payments/${id}`, acciones: ['crear', 'modificar'] },
  { tipo: 'cash_operations', ruta: (id) => `/api/v1/treasury/cash/${id}`, acciones: ['crear', 'modificar'] },
  { tipo: 'bank_movements', ruta: (id) => `/api/v1/reconciliation/movements/${id}`, acciones: ['crear', 'modificar'] },
  { tipo: 'users', ruta: (id) => `/rest/v1/users/${id}`, acciones: ['modificar'] },
];
const ejemplo: Cambio[] = [];
for (let dia = 20; dia >= 14; dia--) {
  const n = dia === 20 ? 14 : 6 + Math.floor(r() * 8);
  let minutos = 19 * 60;
  for (let i = 0; i < n; i++) {
    minutos -= 5 + Math.floor(r() * 50);
    const p = plantillas[Math.floor(r() * plantillas.length)];
    const id = uuid();
    const accion = p.acciones[Math.floor(r() * p.acciones.length)];
    const hh = String(Math.floor(minutos / 60)).padStart(2, '0');
    const mm = String(minutos % 60).padStart(2, '0');
    ejemplo.push({
      id: `h-${dia}-${i}`,
      fecha: `2026-12-${dia}T${hh}:${mm}:${String(Math.floor(r() * 60)).padStart(2, '0')}`,
      actor: actores[Math.floor(r() * actores.length)],
      accion,
      tipo: p.tipo,
      entidad: id,
      ruta: p.ruta(id),
      version: dia >= 19 ? V : 'v2.0.145',
    });
  }
}

export const historial: Cambio[] = [
  ...noria.map(([hora, accion, tipo, entidad, ruta], i): Cambio => ({ id: `n-${i}`, fecha: `2026-12-21T${hora}`, actor: SIS, accion, tipo, entidad, ruta, version: V })),
  ...ejemplo,
  // Ejemplo de una orden aprobada aunque rebasaba el máximo de una empresa
  {
    id: 'x-ejemplo',
    fecha: '2026-12-18T12:20:14',
    actor: 'vortega@noria-demo.mx',
    accion: 'modificar',
    tipo: 'purchase_orders',
    entidad: '18.12.04',
    ruta: '/api/v1/purchase-orders/18.12.04/approve',
    version: 'v2.0.145',
    exceso: { orden: '18.12.04', aprobo: 'Valentina Ortega', filas: [['PUNTO MEET LOGISTICS, S.A. DE C.V. · máximo mensual específico', 'Excede por $5,206.00']] },
  },
];
