/**
 * Tesorería · Facturación CFDI (mismo proceso que NORIA).
 * Por empresa emisora: su perfil fiscal (RFC, nombre fiscal, régimen y código postal),
 * borradores de CFDI (Ingreso o Egreso / nota de crédito) creados a mano o importados de un XLSX,
 * y su emisión con el PAC cuando el adaptador configurado lo permite.
 * Las llaves CSD/PAC no se guardan en el navegador ni en el perfil.
 */
import { contrapartesDirectorio } from './contrapartes';

export type TipoCfdi = 'I' | 'E';
export type EstadoCfdi = 'borrador' | 'emitido';

export interface PerfilFiscal {
  /** Código de la empresa emisora */
  empresa: string;
  rfc: string;
  nombre: string;
  regimen: string;
  cp: string;
}

export interface Comprobante {
  id: string;
  empresa: string;
  tipo: TipoCfdi;
  receptor: { rfc: string; nombre: string; regimen: string; cp: string };
  usoCfdi: string;
  concepto: string;
  /** Importe antes de IVA */
  subtotal: number;
  /** ISO con hora */
  creado: string;
  por: string;
  origen: 'manual' | 'xlsx';
  estado: EstadoCfdi;
}

/** Lo que NORIA fija para todo borrador */
export const IVA = 0.16;
export const condiciones = 'MXN · IVA 16% · PUE · transferencia';
export const iva = (c: Comprobante) => Math.round(c.subtotal * IVA * 100) / 100;
export const total = (c: Comprobante) => Math.round((c.subtotal + iva(c)) * 100) / 100;

export const tiposCfdi: Record<TipoCfdi, { nombre: string; corto: string }> = {
  I: { nombre: 'Ingreso (I)', corto: 'Ingreso' },
  E: { nombre: 'Egreso (E) · nota de crédito', corto: 'Nota de crédito' },
};

export const estadosCfdi: Record<EstadoCfdi, { nombre: string; plural: string; chip: string; punto: string }> = {
  borrador: { nombre: 'Borrador', plural: 'Borradores', chip: 'bg-white/[0.06] text-fg-2', punto: 'text-fg-2' },
  emitido: { nombre: 'Emitido', plural: 'Emitidos', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
};

/** Catálogo c_RegimenFiscal del SAT (los más usados) */
export const regimenes: [string, string][] = [
  ['601', 'General de Ley Personas Morales'],
  ['603', 'Personas Morales con Fines no Lucrativos'],
  ['605', 'Sueldos y Salarios'],
  ['606', 'Arrendamiento'],
  ['612', 'Personas Físicas con Actividades Empresariales y Profesionales'],
  ['616', 'Sin obligaciones fiscales'],
  ['621', 'Incorporación Fiscal'],
  ['625', 'Plataformas Tecnológicas'],
  ['626', 'Régimen Simplificado de Confianza'],
];

/** Catálogo c_UsoCFDI del SAT (los más usados) */
export const usosCfdi: [string, string][] = [
  ['G01', 'Adquisición de mercancías'],
  ['G02', 'Devoluciones, descuentos o bonificaciones'],
  ['G03', 'Gastos en general'],
  ['I01', 'Construcciones'],
  ['I04', 'Equipo de cómputo y accesorios'],
  ['S01', 'Sin efectos fiscales'],
  ['CP01', 'Pagos'],
];

export const nombreRegimen = (c: string) => regimenes.find(([k]) => k === c)?.[1] ?? '';
export const nombreUso = (c: string) => usosCfdi.find(([k]) => k === c)?.[1] ?? '';

/** RFC: 12 caracteres (persona moral) o 13 (persona física) */
export const rfcValido = (r: string) => /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(r);

// ---------- Datos de ejemplo ----------
// La empresa QA y su RFC son los de NORIA; el resto viene del Directorio.
// En NORIA esa empresa no tiene perfil fiscal ni comprobantes.
export const empresasEmisoras = [
  { codigo: 'QA-SFF-220', nombre: 'QA SFF-220 empresa-origen B98A4A73', rfc: 'PSF240618DH8' },
  ...contrapartesDirectorio.filter((c) => c.tipo === 'empresa' && c.activo).map((c) => ({ codigo: c.codigo, nombre: c.nombre, rfc: c.rfc ?? '' })),
];
export const perfilesEjemplo: PerfilFiscal[] = [];
export const comprobantesEjemplo: Comprobante[] = [];
