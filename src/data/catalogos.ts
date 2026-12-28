/**
 * Catálogos (en NORIA: Administración → "Catálogos": opciones configurables que se muestran en pantalla).
 * De NORIA: ventana Nueva opción / Editar con tipo, clave técnica, etiqueta, color del indicador, ícono del
 * sistema, orden, configuración avanzada (JSON) y estado. Tipo "Categoría personalizada" con 6 opciones (clave técnica y orden), todas activas y sin módulos.
 */
export interface OpcionCatalogo {
  id: string;
  nombre: string;
  /** Clave técnica: identifica la opción en las reglas del sistema (deposito, transferencia-spei…) */
  clave: string;
  /** Color del indicador: token de color del sistema (ok, warn, danger…) */
  color?: string | undefined;
  /** Ícono del sistema: nombre interno del ícono */
  icono?: string | undefined;
  /** Configuración avanzada (JSON) */
  config?: string | undefined;
  orden: number;
  activo: boolean;
  /** Módulos donde se muestra (claves de data/permisos); vacío = "—" */
  modulos: string[];
}
export interface TipoCatalogo {
  clave: string;
  nombre: string;
  opciones: OpcionCatalogo[];
}

const op = (orden: number, nombre: string, clave: string): OpcionCatalogo => ({ id: `c${orden}`, nombre, clave, orden, activo: true, modulos: [] });

export const catalogosEjemplo: TipoCatalogo[] = [
  {
    clave: 'categoria-personalizada',
    nombre: 'Categoría personalizada',
    opciones: [
      op(1, 'Depósito bancario', 'deposito'),
      op(2, 'Transferencia SPEI', 'transferencia-spei'),
      op(3, 'Efectivo', 'efectivo'),
      op(4, 'Financiamiento', 'financiamiento'),
      op(5, 'Saldo a favor', 'saldo-favor'),
      op(6, 'Cheque', 'cheque'),
    ],
  },
  // La usa Configuración → Órdenes y comisiones → IVA
  { clave: 'tasas-iva', nombre: 'Tasas de IVA', opciones: [op(1, '16% — Tasa general', 'iva-16')] },
];
