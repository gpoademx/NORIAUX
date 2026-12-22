/**
 * Tesorería · Control de ingresos (mismo proceso que NORIA).
 * Depósitos que los clientes reportan desde su portal; tesorería los verifica contra el banco
 * (verificado) o los rechaza. Quien no usa el portal captura el depósito en la orden, como siempre.
 */

export type EstadoIngreso = 'porVerificar' | 'verificado' | 'rechazado';

export interface Ingreso {
  id: string;
  cliente: string;
  /** Empresa del cliente que hizo el depósito */
  empresaOrigen: string;
  /** Empresa nuestra que lo recibe */
  empresaRecibe: string;
  banco: string;
  claveRastreo: string;
  factura?: string;
  monto: number;
  moneda: 'MXN' | 'USD';
  /** Fecha del depósito (ISO) */
  fecha: string;
  /** Cuándo lo reportó el cliente en el portal (ISO con hora) */
  reportado: string;
  comprobante?: string;
  estado: EstadoIngreso;
  revision?: { fecha: string; por: string };
}

export const estadosIngreso: Record<EstadoIngreso, { nombre: string; plural: string; chip: string; punto: string }> = {
  porVerificar: { nombre: 'Por verificar', plural: 'Por verificar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  verificado: { nombre: 'Verificado', plural: 'Verificados', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  rechazado: { nombre: 'Rechazado', plural: 'Rechazados', chip: 'bg-danger/10 text-danger-fg', punto: 'text-danger' },
};

// ---------- Datos de ejemplo ----------
// En NORIA todavía no hay depósitos reportados: estos 4 son inventados para poder ver la pantalla.
export const ingresosEjemplo: Ingreso[] = [
  {
    id: 'ING-0004',
    cliente: 'QUINCE LEGAL',
    empresaOrigen: 'QUINCE LEGAL, S.C.',
    empresaRecibe: 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.',
    banco: 'BBVA',
    claveRastreo: 'MBAN01002612180045871233',
    factura: 'A-1182',
    monto: 116000,
    moneda: 'MXN',
    fecha: '2026-12-18',
    reportado: '2026-12-18T17:42:00',
    comprobante: 'spei-quincelegal-181226.pdf',
    estado: 'porVerificar',
  },
  {
    id: 'ING-0003',
    cliente: 'DOBLE C DESARROLLOS',
    empresaOrigen: 'DOBLE C DESARROLLOS, S.A. DE C.V.',
    empresaRecibe: 'Grupo Río',
    banco: 'Santander',
    claveRastreo: '2026121640014BMOV0000398765',
    monto: 66000,
    moneda: 'MXN',
    fecha: '2026-12-16',
    reportado: '2026-12-16T10:05:00',
    comprobante: 'comprobante-2c.jpg',
    estado: 'porVerificar',
  },
  {
    id: 'ING-0002',
    cliente: 'INMOBILIARIA CUATRO VIENTOS',
    empresaOrigen: 'INMOBILIARIA CUATRO VIENTOS, S.A. DE C.V.',
    empresaRecibe: 'Grupo Río',
    banco: 'Banorte',
    claveRastreo: '8846APR1202612100002211',
    factura: 'B-0457',
    monto: 34800,
    moneda: 'MXN',
    fecha: '2026-12-10',
    reportado: '2026-12-10T13:20:00',
    comprobante: 'spei-tres-islas.pdf',
    estado: 'verificado',
    revision: { fecha: '2026-12-10T16:02:00', por: 'Valentina Ortega' },
  },
  {
    id: 'ING-0001',
    cliente: 'VEINTIOCHO PLUS',
    empresaOrigen: 'VEINTIOCHO PLUS, S.A. DE C.V.',
    empresaRecibe: 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.',
    banco: 'HSBC',
    claveRastreo: 'HSBC2026120500712',
    monto: 12500,
    moneda: 'MXN',
    fecha: '2026-12-05',
    reportado: '2026-12-05T09:48:00',
    estado: 'rechazado',
    revision: { fecha: '2026-12-05T12:30:00', por: 'Emilio Paredes' },
  },
];
