/**
 * Ingreso máximo mensual del cliente: cuánto lleva recibido en el mes contra su máximo.
 * Lo usan la ficha del cliente (barra), "Nueva orden" (advertencia antes de empezar) y la revisión
 * del aprobador (alerta al abrir la orden).
 *
 * Ingresos del mes: lo que entró en las órdenes del cliente en el mes en curso, sin las canceladas.
 * Colores: azul con holgura; amarillo desde AVISO (70 %); rojo desde CASI (90 %), que es cuando se advierte.
 */
import { clientesDirectorio, type Cliente } from '../data/clientes';
import { recientes, mxn } from '../data/inicio';
import { cargarClientes } from './directorioDatos';
import { confirmar, type Medidor } from './confirmar';

export const AVISO = 70;
export const CASI = 90;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Tipo de cambio de referencia para sumar órdenes en dólares al máximo (que está en pesos) */
export const TC_USD = 18.4;
export const enPesos = (monto: number, moneda = 'MXN') => (moneda === 'USD' ? monto * TC_USD : monto);

export interface UsoMensual {
  /** Lo que ya entró en el mes (sin la orden que se captura) */
  ingresos: number;
  /** Monto de la orden que se captura, en pesos (0 si aún no hay) */
  orden: number;
  /** 0 = sin máximo capturado */
  maximo: number;
  /** Porcentaje que ya llevaba, sin esta orden */
  pctAntes: number;
  /** Porcentaje contando esta orden (puede pasar de 100) */
  pct: number;
  /** "diciembre" */
  mes: string;
}

/** Lo que queda en la orden cuando se continúa aunque el cliente quede casi en su máximo (lo ve el aprobador) */
export interface AvisoMaximo {
  cliente: string;
  /** Monto de la orden (en pesos) con el que se avisó; 0 = se avisó al empezarla, sin monto */
  monto: number;
  pct: number;
  pctAntes: number;
  fecha: string;
}

/** Los clientes guardados antes de existir el dato toman el de ejemplo */
const maximoDe = (c: Cliente) => c.ingresoMaximoMensual ?? clientesDirectorio.find((x) => x.codigo === c.codigo)?.ingresoMaximoMensual ?? 0;

export function usoMensual(c: Cliente, montoOrden = 0, hoy = new Date()): UsoMensual {
  const mesTxt = `${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
  const ingresos = recientes.filter((o) => o.cliente === c.nombre && o.estado !== 'Cancelada' && o.fecha.slice(3) === mesTxt).reduce((a, o) => a + o.monto, 0);
  const maximo = maximoDe(c);
  const orden = Math.max(0, montoOrden);
  const pctDe = (n: number) => (maximo ? (n / maximo) * 100 : 0);
  return { ingresos, orden, maximo, pctAntes: pctDe(ingresos), pct: pctDe(ingresos + orden), mes: MESES[hoy.getMonth()] };
}

/** Uso del mes de un cliente por su nombre, contando el monto de la orden en captura (null si no está en el Directorio) */
export function usoPorNombre(nombre: string, montoOrden = 0): UsoMensual | null {
  const c = cargarClientes().find((x) => x.nombre === nombre);
  return c ? usoMensual(c, montoOrden) : null;
}

/** 99.6 % no se muestra como 100 % */
export const pctTexto = (pct: number) => `${pct < 100 ? Math.floor(pct) : Math.round(pct)}%`;

export const casiAlMaximo = (u: UsoMensual | null): u is UsoMensual => !!u && !!u.maximo && u.pct >= CASI;

/** Título y frase del aviso, con o sin el monto de la orden */
export function textoUso(nombre: string, u: UsoMensual) {
  const rebasa = u.pct > 100; // rojo solo si excede; llegar justo al 100 % sigue en amarillo
  if (!u.orden)
    return {
      titulo: rebasa ? 'Este cliente ya rebasó su máximo mensual' : 'Este cliente está casi en su máximo mensual',
      frase: `${nombre} lleva ${pctTexto(u.pct)} de su ingreso máximo de ${u.mes}.`,
    };
  return {
    titulo: rebasa ? 'Esta orden rebasa el máximo mensual' : 'Esta orden deja al cliente casi en su máximo',
    frase: `${nombre} ya lleva ${pctTexto(u.pctAntes)} de su ingreso máximo de ${u.mes}; con esta orden ${rebasa ? 'lo rebasa' : `llega a ${pctTexto(u.pct)}`}.`,
  };
}

/** Medidor del modal: lo que lleva + esta orden contra el máximo */
export function medidorUso(u: UsoMensual): Medidor {
  const total = u.ingresos + u.orden;
  const sobra = u.maximo - total;
  return {
    valor: pctTexto(u.pct),
    valorNota: u.orden ? `del máximo de ${u.mes}, con esta orden` : `del máximo de ${u.mes}`,
    chip: sobra < 0 ? `Excede por ${mxn(-sobra)}` : `Quedan ${mxn(sobra)}`,
    critico: u.pct > 100,
    base: u.ingresos,
    nuevo: u.orden,
    tope: u.maximo,
    leyenda: {
      base: ['Ya lleva', `${mxn(u.ingresos)} · ${pctTexto(u.pctAntes)}`],
      ...(u.orden ? { nuevo: ['Esta orden', mxn(u.orden)] as [string, string] } : {}),
      tope: ['Máximo', mxn(u.maximo)],
    },
  };
}

/**
 * Antes de empezar una orden o de guardar su monto: si con ella el cliente queda casi en su máximo mensual
 * (o lo rebasa), lo avisa y pregunta si se continúa. Resuelve true si no hace falta avisar o si eligen continuar.
 */
export async function confirmarMaximo(nombre: string, montoOrden = 0): Promise<boolean> {
  const u = usoPorNombre(nombre, montoOrden);
  if (!casiAlMaximo(u)) return true;
  const { titulo, frase } = textoUso(nombre, u);
  return confirmar({
    titulo,
    mensaje: frase,
    aceptar: 'Continuar con la orden',
    tono: 'aviso',
    medidor: medidorUso(u),
    nota: 'Si continúas, el aprobador verá esta alerta al revisar la orden.',
  });
}

/** El aviso que se guarda en la orden cuando eligen continuar */
export const avisoDe = (cliente: string, u: UsoMensual): AvisoMaximo => ({
  cliente,
  monto: u.orden,
  pct: Math.round(u.pct),
  pctAntes: Math.round(u.pctAntes),
  fecha: new Date().toISOString(),
});
