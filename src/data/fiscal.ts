/**
 * Fiscal SCP (en NORIA: Configuración → "Fiscal SCP").
 * Matriz gravable SCP global (versión 3, vigente desde 7/10/2026) y tarifa ISR mensual 2026 (Art. 96, 11 renglones),
 * tal como se ven en NORIA. Las versiones 1 y 2 no se ven en NORIA.
 */
export interface RangoScp {
  /** Tope superior del rango (inclusivo); el inicio es el tope anterior + 0.01 */
  hasta: number;
  /** Porción del acumulado bruto mensual que se vuelve base gravable, en % */
  porcion: number;
}
export interface VersionScp {
  version: number;
  vigenteDesde: string;
  nota: string;
  rangos: RangoScp[];
  por?: string;
}

export const matrizScpNoria: VersionScp = {
  version: 3,
  vigenteDesde: '2026-10-07',
  nota: 'Decisión final del negocio 2026-10-07: conservar únicamente hasta 500,000 10%; hasta 1,000,000 20%; hasta 2,000,000 30%. Topes inclusivos, fronteras a centavo.',
  rangos: [
    { hasta: 500000, porcion: 10 },
    { hasta: 1000000, porcion: 20 },
    { hasta: 2000000, porcion: 30 },
  ],
};

export interface RenglonIsr {
  inferior: number;
  /** null = "En adelante" */
  superior: number | null;
  cuota: number;
  /** % sobre excedente del límite inferior */
  tasa: number;
}
export const tarifaIsr2026: RenglonIsr[] = [
  { inferior: 0.01, superior: 844.59, cuota: 0, tasa: 1.92 },
  { inferior: 844.6, superior: 7168.51, cuota: 16.22, tasa: 6.4 },
  { inferior: 7168.52, superior: 12598.02, cuota: 420.95, tasa: 10.88 },
  { inferior: 12598.03, superior: 14644.64, cuota: 1011.68, tasa: 16 },
  { inferior: 14644.65, superior: 17533.64, cuota: 1339.14, tasa: 17.92 },
  { inferior: 17533.65, superior: 35362.83, cuota: 1856.84, tasa: 21.36 },
  { inferior: 35362.84, superior: 55736.68, cuota: 5665.16, tasa: 23.52 },
  { inferior: 55736.69, superior: 106410.5, cuota: 10457.09, tasa: 30 },
  { inferior: 106410.51, superior: 141880.66, cuota: 25659.23, tasa: 32 },
  { inferior: 141880.67, superior: 425641.99, cuota: 37009.69, tasa: 34 },
  { inferior: 425642, superior: null, cuota: 133488.54, tasa: 35 },
];

/** ISR mensual (Art. 96) sobre una base gravable: cuota fija + % sobre el excedente del límite inferior */
export function isrMensual(base: number) {
  if (base <= 0) return 0;
  const r = tarifaIsr2026.findLast((x) => base >= x.inferior) ?? tarifaIsr2026[0];
  return Math.round((r.cuota + ((base - r.inferior) * r.tasa) / 100) * 100) / 100;
}

/** Rango de la matriz que corresponde a un acumulado; undefined si pasa del último tope */
export const rangoDe = (rangos: RangoScp[], acumulado: number) => rangos.find((r) => acumulado <= r.hasta);
