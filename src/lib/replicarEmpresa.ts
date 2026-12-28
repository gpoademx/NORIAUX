/**
 * Replicar la configuración de una empresa a otras: qué se puede copiar, cómo queda cada destino y qué cambia.
 * Solo la configuración; la identidad (razón social, RFC, contacto, domicilio, grupo, cuentas y documentos) no se copia.
 */
import { mxn, type Contraparte } from '../data/contrapartes';
import { clavesLimite, limitesPropios } from './limitesEmpresa';

export type Parte = 'limites' | 'traslados' | 'comisionistas' | 'bloqueo';
/** reemplazar = queda igual que el origen; completar = respeta lo que el destino ya tenga */
export type Modo = 'reemplazar' | 'completar';

/** Un dato del destino y qué le pasa */
export interface Dato {
  /** Qué dato es ("Mensual", el nombre del comisionista…); vacío si el apartado ya lo dice */
  etiqueta: string;
  texto: string;
  estado: 'igual' | 'nuevo' | 'quita' | 'cambia';
  /** Valor anterior, si cambia */
  antes?: string;
  /** Lo que se deja era el valor de fábrica, no algo que alguien configuró */
  deFabrica?: boolean;
}
export interface CambioParte {
  parte: Parte;
  datos: Dato[];
  /** Por qué no se copia (p. ej. destinos de otro grupo) */
  nota?: string;
}

export const partes: Parte[] = ['limites', 'traslados', 'comisionistas', 'bloqueo'];
export const nombreParte: Record<Parte, string> = {
  limites: 'Máximo que puede recibir',
  traslados: 'Destinos de traslado',
  comisionistas: 'Comisionistas y su porcentaje',
  bloqueo: 'Bloquear comisiones de traslado',
};
const etiquetaLimite = { operacion: 'Por orden', mensual: 'Mensual', anual: 'Anual' };
const TODAS = 'Cualquier intermediaria del grupo';
const pct = (n: number | undefined) => `${n ?? 0}%`;

export function replicador(todas: Contraparte[]) {
  const porCodigo = new Map(todas.map((c) => [c.codigo, c]));
  const nombre = (codigo: string) => porCodigo.get(codigo)?.nombre ?? codigo;

  /** ¿El origen tiene algo que copiar en esa parte? Copiar un vacío solo borraría lo del destino. */
  const tiene = (o: Contraparte, p: Parte) => (p === 'limites' ? clavesLimite.some((k) => limitesPropios(o)[k]) : p === 'comisionistas' ? !!o.comisionistasEmpresa?.length : true);
  /** Partes que se marcan solas: las que el origen tiene configuradas, no las que están como vienen de fábrica */
  const sugerida = (o: Contraparte, p: Parte) => tiene(o, p) && (p === 'traslados' ? !!o.trasladosA : p === 'bloqueo' ? !!o.bloquearComisionTraslado : true);

  function resumen(o: Contraparte, p: Parte): string {
    if (p === 'limites') return clavesLimite.flatMap((k) => (limitesPropios(o)[k] ? [`${etiquetaLimite[k]} ${mxn(limitesPropios(o)[k]!)}`] : [])).join(' · ') || 'No tiene máximo propio';
    if (p === 'traslados') return o.trasladosA ? `${o.trasladosA.length} ${o.trasladosA.length === 1 ? 'empresa autorizada' : 'empresas autorizadas'}` : TODAS;
    if (p === 'comisionistas') return (o.comisionistasEmpresa ?? []).map((v) => `${nombre(v.codigo)} ${pct(v.comision)}`).join(' · ') || 'No tiene comisionistas';
    return o.bloquearComisionTraslado ? 'Sí' : 'No';
  }

  /** Destinos del origen que le sirven a la otra: intermediarias de su grupo, menos ella misma */
  const destinosPara = (o: Contraparte, d: Contraparte) => (o.trasladosA ?? []).filter((cod) => cod !== d.codigo && (!d.grupo || porCodigo.get(cod)?.grupo === d.grupo));

  /** Cómo quedaría el destino (copia; no modifica nada) */
  function aplicar(o: Contraparte, d: Contraparte, elegidas: Parte[], modo: Modo): Contraparte {
    const n = structuredClone(d);
    const completar = modo === 'completar';
    if (elegidas.includes('limites') && tiene(o, 'limites')) n.limites = { ...limitesPropios(o), ...(completar && limitesPropios(d)) };
    if (elegidas.includes('traslados') && !(completar && d.trasladosA)) {
      if (!o.trasladosA) n.trasladosA = undefined;
      else if (destinosPara(o, d).length) n.trasladosA = destinosPara(o, d);
    }
    if (elegidas.includes('comisionistas') && tiene(o, 'comisionistas')) {
      const suyos = d.comisionistasEmpresa ?? [];
      const del = structuredClone(o.comisionistasEmpresa!);
      n.comisionistasEmpresa = completar ? [...suyos, ...del.filter((v) => !suyos.some((s) => s.codigo === v.codigo))] : del;
    }
    if (elegidas.includes('bloqueo') && !(completar && d.bloquearComisionTraslado)) n.bloquearComisionTraslado = o.bloquearComisionTraslado || undefined;
    return n;
  }

  /** `defecto`: lo que hay si nadie lo ha configurado; dejarlo no es perder nada */
  const dato = (etiqueta: string, antes: string | undefined, despues: string | undefined, defecto?: string): Dato[] => {
    if (antes === undefined && despues === undefined) return [];
    const base = { etiqueta, texto: (despues ?? antes)! };
    if (antes === despues) return [{ ...base, estado: 'igual' }];
    const deFabrica = antes !== undefined && antes === defecto;
    if (despues === undefined) return [{ ...base, estado: 'quita', deFabrica }];
    return antes === undefined ? [{ ...base, estado: 'nuevo' }] : [{ ...base, estado: 'cambia', antes, deFabrica }];
  };

  /** Qué cambia en el destino, parte por parte */
  function cambios(o: Contraparte, d: Contraparte, elegidas: Parte[], modo: Modo): CambioParte[] {
    const n = aplicar(o, d, elegidas, modo);
    return elegidas.map((parte): CambioParte => {
      if (parte === 'limites') {
        const v = (c: Contraparte, k: (typeof clavesLimite)[number]) => (limitesPropios(c)[k] ? mxn(limitesPropios(c)[k]!) : undefined);
        return { parte, datos: clavesLimite.flatMap((k) => dato(etiquetaLimite[k], v(d, k), v(n, k))) };
      }
      if (parte === 'traslados') {
        const lista = (c: Contraparte) => (c.trasladosA ? c.trasladosA.map(nombre) : [TODAS]);
        const [a, b] = [lista(d), lista(n)];
        const fuera = o.trasladosA ? o.trasladosA.filter((c) => c !== d.codigo).length - destinosPara(o, d).length : 0;
        const respeta = modo === 'completar' && !!d.trasladosA;
        return {
          parte,
          datos: [...new Set([...a, ...b])].flatMap((x) => dato('', a.includes(x) ? x : undefined, b.includes(x) ? x : undefined, TODAS)),
          ...(fuera && !respeta && { nota: destinosPara(o, d).length ? `${fuera} de otro grupo no se ${fuera === 1 ? 'copia' : 'copian'}.` : 'Los destinos del origen son de otro grupo: se queda como está.' }),
        };
      }
      if (parte === 'comisionistas') {
        const v = (c: Contraparte, cod: string) => c.comisionistasEmpresa?.find((x) => x.codigo === cod);
        const codigos = [...new Set([...(d.comisionistasEmpresa ?? []), ...(n.comisionistasEmpresa ?? [])].map((x) => x.codigo))];
        return { parte, datos: codigos.flatMap((c) => dato(nombre(c), v(d, c) && pct(v(d, c)!.comision), v(n, c) && pct(v(n, c)!.comision))) };
      }
      return { parte, datos: dato('', d.bloquearComisionTraslado ? 'Sí' : 'No', n.bloquearComisionTraslado ? 'Sí' : 'No', 'No') };
    });
  }
  return { tiene, sugerida, resumen, aplicar, cambios };
}
export const pierde = (c: CambioParte) => c.datos.some((d) => (d.estado === 'quita' || d.estado === 'cambia') && !d.deFabrica);
export const cambia = (c: CambioParte) => c.datos.some((d) => d.estado !== 'igual');
