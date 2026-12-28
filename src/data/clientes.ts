/** Clientes de ejemplo. Los cinco primeros vienen de la pantalla de NORIA; el resto es inventado. */

export type TipoSaldo = 'deposito' | 'balanceOC' | 'efectivo' | 'financiamiento' | 'resguardo';

export const tiposSaldo: { clave: TipoSaldo; nombre: string; corto: string; texto: string; icono: 'wallet' | 'card' | 'cash' | 'landmark' | 'shield' }[] = [
  { clave: 'deposito', nombre: 'Depósitos', corto: 'Depósito', texto: 'text-brand-soft', icono: 'wallet' },
  { clave: 'balanceOC', nombre: 'Balance OC', corto: 'Balance OC', texto: 'text-violet-fg', icono: 'card' },
  { clave: 'efectivo', nombre: 'Efectivo', corto: 'Efectivo', texto: 'text-warn-fg', icono: 'cash' },
  { clave: 'financiamiento', nombre: 'Financiamiento', corto: 'Financ.', texto: 'text-sky-fg', icono: 'landmark' },
  { clave: 'resguardo', nombre: 'Resguardo', corto: 'Resguardo', texto: 'text-ok-fg', icono: 'shield' },
];

/** Sobre qué se calcula una comisión del plan (el monto específico se captura en la orden) */
export type BasePlan = 'Total' | 'Subtotal' | 'Monto específico';
export interface CobroPlan {
  /** En % */
  pct: number;
  base: BasePlan;
}
export interface EstrategiaPlan {
  /** slug del catálogo de Estrategias */
  k: string;
  label: string;
  empresa: CobroPlan;
  isr: 'no' | 'scp';
  /** Una o varias líneas (cada % con su base), o el residual del retorno (sin %) */
  comisionista: { lineas: CobroPlan[]; residual: boolean };
}
/** Plan de un cliente con un comisionista (en NORIA: "Estrategias y factura inicial") */
export interface PlanComision {
  factura: { empresa: CobroPlan & { aplica: boolean; cobra: 'porcentaje' | 'iva' }; comisionista: CobroPlan & { aplica: boolean } };
  estrategias: EstrategiaPlan[];
}

export interface Cliente {
  codigo: string;
  nombre: string;
  rfc: string;
  activo: boolean;
  /** Cuándo se dio de alta (AAAA-MM-DD); la pone directorioDatos al guardar */
  alta?: string | undefined;
  /** Contacto adicional (en NORIA: nombre y teléfono del contacto) */
  contacto?: { nombre: string; email: string; telefono: string };
  cuentas: { banco: string; clabe: string; titular?: string | undefined }[];
  /** Datos generales (como en NORIA: teléfono, correo y dirección del cliente) */
  telefono?: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
  estado?: string;
  cp?: string;
  /** Socios de la SCP: a ellos se les paga el desvío y se les acumula el ISR por mes */
  socios?: { id: string; nombre: string; rfc?: string | undefined }[];
  /** Comisionistas vinculados, cada uno con su plan. `comision`: el % único de versiones anteriores; ya no se usa */
  comisionistas?: { codigo: string; plan?: PlanComision | undefined; comision?: number | undefined }[];
  /** La cadena de traslados retiene toda la comisión de la factura */
  retieneTodo?: boolean;
  /** Permitir comisión de empresa debajo de la del grupo */
  comisionDebajo?: boolean;
  /** Documentos cargados (solo sus datos) */
  documentos?: { id: string; nombre: string; tamano: number; fecha: string }[];
  saldos: Partial<Record<TipoSaldo, number>>;
  /** Dónde está su saldo en resguardo: depositado en una empresa o sindicato, o guardado en efectivo */
  resguardoEn?: { forma: 'deposito' | 'efectivo'; monto: number; entidad?: string; rol?: 'Empresa' | 'Sindicato' }[];
  /** Ingreso máximo mensual (cuánto se le puede recibir en un mes). 0 = sin máximo; sin dato = no capturado. */
  ingresoMaximoMensual?: number;
  /** Fecha de la última transacción (dd/mm/aaaa) */
  ultimoMovimiento?: string;
}

export const clientesDirectorio: Cliente[] = [
  { codigo: 'CLI-04087', nombre: 'QUINCE LEGAL', rfc: 'DVZ221007HS5', activo: true, cuentas: [], ingresoMaximoMensual: 150000, saldos: { balanceOC: 78263.41, efectivo: 890077.59 }, ultimoMovimiento: '16/12/2026' },
  { codigo: 'CLI-02458', nombre: 'VEINTIOCHO PLUS', rfc: 'WKZ221027240', activo: true, cuentas: [], ingresoMaximoMensual: 120000, saldos: { deposito: 83644, balanceOC: 76275.86, efectivo: 10000 }, ultimoMovimiento: '15/12/2026' },
  {
    codigo: 'CLI-00954',
    nombre: 'DOBLE C DESARROLLOS',
    rfc: 'AWJ190314052',
    activo: true,
    contacto: { nombre: 'Fernando Ibarra', email: 'fibarra@doblec.mx', telefono: '81 1234 5678' },
    cuentas: [{ banco: 'BBVA', clabe: '012580507386943054' }],
    ingresoMaximoMensual: 250000,
    saldos: { deposito: 190400, balanceOC: 144178.72, financiamiento: 56896.56 },
    ultimoMovimiento: '16/12/2026',
  },
  // Para probar el aviso del ingreso máximo mensual: lleva $85,000 de $100,000 en diciembre (85 %).
  // Una orden con $5,000 o más de ingresos lo deja casi en su máximo (90 %); con más de $15,000 lo rebasa.
  {
    codigo: 'CLI-09001',
    nombre: 'CLIENTE DE PRUEBA',
    rfc: 'PRU201201AB1',
    activo: true,
    contacto: { nombre: 'Contacto de prueba', email: 'prueba@noria-demo.mx', telefono: '81 0000 0000' },
    cuentas: [{ banco: 'BBVA', clabe: '012580000000000017' }],
    ingresoMaximoMensual: 100000,
    saldos: { deposito: 85000 },
    ultimoMovimiento: '20/12/2026',
  },
  { codigo: 'CLI-03446', nombre: 'ERRE TECH', rfc: 'BWZ200118UX8', activo: true, cuentas: [], saldos: { deposito: 770200, balanceOC: 67779.3 }, ultimoMovimiento: '12/12/2026' },
  {
    codigo: 'CLI-04083',
    nombre: 'CONFORT TOTAL',
    rfc: 'MYS170826WW0',
    activo: true,
    comisionistas: [
      {
        codigo: 'COM-00110',
        plan: {
          factura: { empresa: { aplica: true, cobra: 'porcentaje', pct: 3, base: 'Subtotal' }, comisionista: { aplica: false, pct: 0, base: 'Total' } },
          estrategias: [
            { k: 'efectivo', label: 'Efectivo', empresa: { pct: 4, base: 'Monto específico' }, isr: 'no', comisionista: { lineas: [{ pct: 0.5, base: 'Total' }], residual: false } },
            { k: 'transferencia', label: 'Transferencia', empresa: { pct: 0.5, base: 'Subtotal' }, isr: 'no', comisionista: { lineas: [{ pct: 0.5, base: 'Total' }], residual: false } },
          ],
        },
      },
    ],
    contacto: { nombre: 'Regina Campos', email: 'pagos@confortotal.mx', telefono: '81 8765 4321' },
    cuentas: [
      { banco: 'Banorte', clabe: '072580728633736856' },
      { banco: 'Santander', clabe: '014580908552520918' },
    ],
    resguardoEn: [{ forma: 'deposito', monto: 42000, entidad: 'SINDICATO 0232', rol: 'Sindicato' }, { forma: 'efectivo', monto: 8000 }], ingresoMaximoMensual: 300000,
    saldos: { deposito: 8055, balanceOC: 15710.67, resguardo: 50000 },
    ultimoMovimiento: '17/12/2026',
  },
  {
    codigo: 'CLI-00012',
    nombre: 'A.C. PLUMA NORESTE',
    rfc: 'LPY0904234P5',
    activo: true,
    comisionistas: [{ codigo: 'COM-00110' }],
    contacto: { nombre: 'Gustavo Leyva', email: 'tesoreria@plumanoreste.org', telefono: '81 2233 4455' },
    cuentas: [{ banco: 'BBVA', clabe: '012580928959268800' }],
    ingresoMaximoMensual: 400000,
    saldos: { deposito: 412300, balanceOC: 9000, efectivo: 15200 },
    ultimoMovimiento: '17/12/2026',
  },
  { codigo: 'CLI-01377', nombre: 'ACEROS DEL BAJÍO', rfc: 'URY151219GZ1', activo: true, cuentas: [{ banco: 'HSBC', clabe: '021580217970772048' }], ingresoMaximoMensual: 500000, saldos: { deposito: 125000, financiamiento: 300000 }, ultimoMovimiento: '09/12/2026' },
  { codigo: 'CLI-02210', nombre: 'AGRÍCOLA LOS NOGALES', rfc: 'FHT1811256N8', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '03/09/2026' },
  { codigo: 'CLI-03118', nombre: 'ALIMENTOS SIERRA MADRE', rfc: 'GXU201227MC6', activo: true, contacto: { nombre: 'Daniela Ochoa', email: 'dochoa@sierramadre.mx', telefono: '81 3344 5566' }, cuentas: [], saldos: { balanceOC: 23450.5 }, ultimoMovimiento: '11/12/2026' },
  { codigo: 'CLI-00488', nombre: 'BIOFARMA REGIOMONTANA', rfc: 'VCL110112N67', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-02987', nombre: 'CASA MONTEMAYOR', rfc: 'ZDB190520222', activo: true, cuentas: [{ banco: 'Banamex', clabe: '002580940298586257' }], ingresoMaximoMensual: 180000, saldos: { deposito: 64000, efectivo: 38000 }, ultimoMovimiento: '14/12/2026' },
  {
    codigo: 'CLI-00733',
    nombre: 'COMERCIAL NORTEÑA',
    rfc: 'MJL070609TS5',
    activo: true,
    contacto: { nombre: 'Teresa Aguilar', email: 'melizondo@comnortena.mx', telefono: '81 5566 7788' },
    cuentas: [{ banco: 'Banorte', clabe: '072580481371979270' }],
    ingresoMaximoMensual: 100000,
    saldos: { deposito: 97300, balanceOC: 87500, efectivo: 9800 },
    ultimoMovimiento: '15/12/2026',
  },
  { codigo: 'CLI-03905', nombre: 'CONSTRUCTORA PUENTE ALTO', rfc: 'ERT2105171H4', activo: true, cuentas: [], saldos: { financiamiento: 1250000 }, ultimoMovimiento: '01/12/2026' },
  { codigo: 'CLI-01642', nombre: 'DISTRIBUIDORA EL FARO', rfc: 'VBB1607176C8', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '22/07/2026' },
  { codigo: 'CLI-04102', nombre: 'ENERGÍA SOLAR DEL NORTE', rfc: 'LYW230318N78', activo: true, contacto: { nombre: 'Jorge Cantú', email: 'jcantu@esnorte.com', telefono: '81 6677 8899' }, cuentas: [], saldos: { deposito: 230000, balanceOC: 41200 }, ultimoMovimiento: '17/12/2026' },
  { codigo: 'CLI-00219', nombre: 'FERRETERA GARZA SADA', rfc: 'JKJ051004S27', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-02755', nombre: 'GRUPO LOGÍSTICO ANÁHUAC', rfc: 'RBS170110HB3', activo: true, cuentas: [{ banco: 'Santander', clabe: '014580813031620385' }], resguardoEn: [{ forma: 'efectivo', monto: 25000 }], ingresoMaximoMensual: 200000, saldos: { deposito: 58900, balanceOC: 12000, efectivo: 44500, resguardo: 25000 }, ultimoMovimiento: '13/12/2026' },
  { codigo: 'CLI-03561', nombre: 'HOTELERA LOMA ALTA', rfc: 'CUA200118737', activo: true, cuentas: [], saldos: { efectivo: 72300 }, ultimoMovimiento: '10/12/2026' },
  { codigo: 'CLI-01890', nombre: 'INMOBILIARIA VALLE ORIENTE', rfc: 'FCY130712GK2', activo: true, contacto: { nombre: 'Sofía Treviño', email: 'strevino@ivo.mx', telefono: '81 7788 9900' }, cuentas: [], saldos: { deposito: 845000, financiamiento: 500000 }, ultimoMovimiento: '16/12/2026' },
  { codigo: 'CLI-02334', nombre: 'LABORATORIOS CUMBRES', rfc: 'STG140104DU2', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '30/06/2026' },
  { codigo: 'CLI-04011', nombre: 'MANUFACTURAS APODACA', rfc: 'GJL220119VW3', activo: true, cuentas: [], saldos: { balanceOC: 156000.25 }, ultimoMovimiento: '08/12/2026' },
  { codigo: 'CLI-00905', nombre: 'MUEBLES SAN PEDRO', rfc: 'CTF090916VU7', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-03277', nombre: 'PLÁSTICOS INDUSTRIALES REGIO', rfc: 'VYN190717V48', activo: true, cuentas: [{ banco: 'BBVA', clabe: '012580856001835949' }], saldos: { deposito: 15000, efectivo: 120000 }, ultimoMovimiento: '15/12/2026' },
  { codigo: 'CLI-01155', nombre: 'SERVICIOS MÉDICOS LINDAVISTA', rfc: 'ZHL1212017F6', activo: true, cuentas: [], saldos: { deposito: 33000 }, ultimoMovimiento: '05/12/2026' },
  { codigo: 'CLI-03733', nombre: 'TRANSPORTES DEL GOLFO', rfc: 'JST2005027P2', activo: true, contacto: { nombre: 'Raúl Benavides', email: 'rbenavides@tdgolfo.mx', telefono: '81 9900 1122' }, cuentas: [], saldos: { deposito: 410000, balanceOC: 98700, financiamiento: 150000 }, ultimoMovimiento: '17/12/2026' },
  { codigo: 'CLI-02066', nombre: 'VIDRIERA LINARES', rfc: 'MLX150628HP0', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '14/05/2026' },
];
