/** Clientes de ejemplo. Los cinco primeros vienen de la pantalla de NORIA; el resto es inventado. */

export type TipoSaldo = 'deposito' | 'balanceOC' | 'efectivo' | 'financiamiento' | 'resguardo';

export const tiposSaldo: { clave: TipoSaldo; nombre: string; corto: string; texto: string; icono: 'wallet' | 'card' | 'cash' | 'landmark' | 'shield' }[] = [
  { clave: 'deposito', nombre: 'Depósitos', corto: 'Depósito', texto: 'text-brand-soft', icono: 'wallet' },
  { clave: 'balanceOC', nombre: 'Balance OC', corto: 'Balance OC', texto: 'text-violet-fg', icono: 'card' },
  { clave: 'efectivo', nombre: 'Efectivo', corto: 'Efectivo', texto: 'text-warn-fg', icono: 'cash' },
  { clave: 'financiamiento', nombre: 'Financiamiento', corto: 'Financ.', texto: 'text-sky-fg', icono: 'landmark' },
  { clave: 'resguardo', nombre: 'Resguardo', corto: 'Resguardo', texto: 'text-ok-fg', icono: 'shield' },
];

export interface Cliente {
  codigo: string;
  nombre: string;
  rfc: string;
  activo: boolean;
  /** Contacto adicional (en NORIA: nombre y teléfono del contacto) */
  contacto?: { nombre: string; email: string; telefono: string };
  cuentas: { banco: string; clabe: string; titular?: string }[];
  /** Datos generales (como en NORIA: teléfono, correo y dirección del cliente) */
  telefono?: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
  estado?: string;
  cp?: string;
  /** Socios de la SCP: a ellos se les paga el desvío y se les acumula el ISR por mes */
  socios?: { id: string; nombre: string; rfc?: string }[];
  /** Comisionistas vinculados y su comisión (en %) */
  comisionistas?: { codigo: string; comision?: number }[];
  /** La cadena de traslados retiene toda la comisión de la factura */
  retieneTodo?: boolean;
  /** Permitir comisión de empresa debajo de la del grupo */
  comisionDebajo?: boolean;
  /** Documentos cargados (solo sus datos) */
  documentos?: { id: string; nombre: string; tamano: number; fecha: string }[];
  saldos: Partial<Record<TipoSaldo, number>>;
  /** Fecha de la última transacción (dd/mm/aaaa) */
  ultimoMovimiento?: string;
}

export const clientesDirectorio: Cliente[] = [
  { codigo: 'CLI-04087', nombre: '15TRECE LAW', rfc: 'TLA220523B23', activo: true, cuentas: [], saldos: { balanceOC: 78263.41, efectivo: 890077.59 }, ultimoMovimiento: '16/12/2026' },
  { codigo: 'CLI-02458', nombre: '28MAS', rfc: 'MAS220729F83', activo: true, cuentas: [], saldos: { deposito: 83644, balanceOC: 76275.86, efectivo: 10000 }, ultimoMovimiento: '15/12/2026' },
  {
    codigo: 'CLI-00954',
    nombre: '2C SINERGIA EN DESARROLLOS',
    rfc: 'CSD1902129E8',
    activo: true,
    contacto: { nombre: 'Rodrigo Salinas', email: 'rsalinas@2csinergia.mx', telefono: '81 1234 5678' },
    cuentas: [{ banco: 'BBVA', clabe: '012580001234567891' }],
    saldos: { deposito: 190400, balanceOC: 144178.72, financiamiento: 56896.56 },
    ultimoMovimiento: '16/12/2026',
  },
  { codigo: 'CLI-03446', nombre: '2R TECHNOLOGY', rfc: 'RTE201130EC9', activo: true, cuentas: [], saldos: { deposito: 770200, balanceOC: 67779.3 }, ultimoMovimiento: '12/12/2026' },
  {
    codigo: 'CLI-04083',
    nombre: '360 CONFORT',
    rfc: 'TSC170717AW2',
    activo: true,
    contacto: { nombre: 'Lucía Garza', email: 'pagos@360confort.com', telefono: '81 8765 4321' },
    cuentas: [
      { banco: 'Banorte', clabe: '072580009876543210' },
      { banco: 'Santander', clabe: '014580005555444433' },
    ],
    saldos: { deposito: 8055, balanceOC: 15710.67, resguardo: 50000 },
    ultimoMovimiento: '17/12/2026',
  },
  {
    codigo: 'CLI-00012',
    nombre: 'A.C. POLLO NORESTE',
    rfc: 'APN0904153K1',
    activo: true,
    contacto: { nombre: 'Héctor Villarreal', email: 'tesoreria@pollonoreste.org', telefono: '81 2233 4455' },
    cuentas: [{ banco: 'BBVA', clabe: '012580004444333322' }],
    saldos: { deposito: 412300, balanceOC: 9000, efectivo: 15200 },
    ultimoMovimiento: '17/12/2026',
  },
  { codigo: 'CLI-01377', nombre: 'ACEROS DEL BAJÍO', rfc: 'ABA150311QW4', activo: true, cuentas: [{ banco: 'HSBC', clabe: '021580003333222211' }], saldos: { deposito: 125000, financiamiento: 300000 }, ultimoMovimiento: '09/12/2026' },
  { codigo: 'CLI-02210', nombre: 'AGRÍCOLA LOS NOGALES', rfc: 'ALN181022MN7', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '03/09/2026' },
  { codigo: 'CLI-03118', nombre: 'ALIMENTOS SIERRA MADRE', rfc: 'ASM200607TR2', activo: true, contacto: { nombre: 'Daniela Ochoa', email: 'dochoa@sierramadre.mx', telefono: '81 3344 5566' }, cuentas: [], saldos: { balanceOC: 23450.5 }, ultimoMovimiento: '11/12/2026' },
  { codigo: 'CLI-00488', nombre: 'BIOFARMA REGIOMONTANA', rfc: 'BRE110214LP9', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-02987', nombre: 'CASA MONTEMAYOR', rfc: 'CMO190830AB1', activo: true, cuentas: [{ banco: 'Banamex', clabe: '002580001111222233' }], saldos: { deposito: 64000, efectivo: 38000 }, ultimoMovimiento: '14/12/2026' },
  {
    codigo: 'CLI-00733',
    nombre: 'COMERCIAL NORTEÑA',
    rfc: 'CNO070519HG3',
    activo: true,
    contacto: { nombre: 'Marta Elizondo', email: 'melizondo@comnortena.mx', telefono: '81 5566 7788' },
    cuentas: [{ banco: 'Banorte', clabe: '072580002222111100' }],
    saldos: { deposito: 97300, balanceOC: 87500, efectivo: 9800 },
    ultimoMovimiento: '15/12/2026',
  },
  { codigo: 'CLI-03905', nombre: 'CONSTRUCTORA PUENTE ALTO', rfc: 'CPA210118ZX5', activo: true, cuentas: [], saldos: { financiamiento: 1250000 }, ultimoMovimiento: '01/12/2026' },
  { codigo: 'CLI-01642', nombre: 'DISTRIBUIDORA EL FARO', rfc: 'DFA160425PL8', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '22/07/2026' },
  { codigo: 'CLI-04102', nombre: 'ENERGÍA SOLAR DEL NORTE', rfc: 'ESN230301RT6', activo: true, contacto: { nombre: 'Jorge Cantú', email: 'jcantu@esnorte.com', telefono: '81 6677 8899' }, cuentas: [], saldos: { deposito: 230000, balanceOC: 41200 }, ultimoMovimiento: '17/12/2026' },
  { codigo: 'CLI-00219', nombre: 'FERRETERA GARZA SADA', rfc: 'FGS050912KD4', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-02755', nombre: 'GRUPO LOGÍSTICO ANÁHUAC', rfc: 'GLA170228VB2', activo: true, cuentas: [{ banco: 'Santander', clabe: '014580007777888899' }], saldos: { deposito: 58900, balanceOC: 12000, efectivo: 44500, resguardo: 25000 }, ultimoMovimiento: '13/12/2026' },
  { codigo: 'CLI-03561', nombre: 'HOTELERA CERRO DE LA SILLA', rfc: 'HCS200915NM3', activo: true, cuentas: [], saldos: { efectivo: 72300 }, ultimoMovimiento: '10/12/2026' },
  { codigo: 'CLI-01890', nombre: 'INMOBILIARIA VALLE ORIENTE', rfc: 'IVO130703QA8', activo: true, contacto: { nombre: 'Sofía Treviño', email: 'strevino@ivo.mx', telefono: '81 7788 9900' }, cuentas: [], saldos: { deposito: 845000, financiamiento: 500000 }, ultimoMovimiento: '16/12/2026' },
  { codigo: 'CLI-02334', nombre: 'LABORATORIOS CUMBRES', rfc: 'LCU140820WE5', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '30/06/2026' },
  { codigo: 'CLI-04011', nombre: 'MANUFACTURAS APODACA', rfc: 'MAP220117TY7', activo: true, cuentas: [], saldos: { balanceOC: 156000.25 }, ultimoMovimiento: '08/12/2026' },
  { codigo: 'CLI-00905', nombre: 'MUEBLES SAN PEDRO', rfc: 'MSP090406UI1', activo: false, cuentas: [], saldos: {} },
  { codigo: 'CLI-03277', nombre: 'PLÁSTICOS INDUSTRIALES REGIO', rfc: 'PIR190722OP4', activo: true, cuentas: [{ banco: 'BBVA', clabe: '012580008888999900' }], saldos: { deposito: 15000, efectivo: 120000 }, ultimoMovimiento: '15/12/2026' },
  { codigo: 'CLI-01155', nombre: 'SERVICIOS MÉDICOS LINCOLN', rfc: 'SML120530AS6', activo: true, cuentas: [], saldos: { deposito: 33000 }, ultimoMovimiento: '05/12/2026' },
  { codigo: 'CLI-03733', nombre: 'TRANSPORTES DEL GOLFO', rfc: 'TGO200211DF9', activo: true, contacto: { nombre: 'Raúl Benavides', email: 'rbenavides@tdgolfo.mx', telefono: '81 9900 1122' }, cuentas: [], saldos: { deposito: 410000, balanceOC: 98700, financiamiento: 150000 }, ultimoMovimiento: '17/12/2026' },
  { codigo: 'CLI-02066', nombre: 'VIDRIERA LINARES', rfc: 'VLI150119GH2', activo: true, cuentas: [], saldos: {}, ultimoMovimiento: '14/05/2026' },
];
