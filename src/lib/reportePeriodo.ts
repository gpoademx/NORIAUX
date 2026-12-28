/**
 * Lógica común de los reportes por período (components/reportes/Periodo.astro):
 * filtra las órdenes por fechas, moneda, estado y búsqueda; cada reporte arma sus filas a partir de ellas.
 */
import { q } from './ui';
import { avisar, coincide } from './directorio';
import { descargarLibro, hoy } from './exportar';
import type { OrdenReporte } from '../data/reportes';
import { ordenesVisibles, recargarAlCambiarRol } from './ordenesVisibles';

export interface ConfigPeriodo<T> {
  /** Nombre del archivo y de la hoja de Excel */
  nombre: string;
  /** Arma las filas con las órdenes ya filtradas y la empresa o comisionista elegido ('' = todos) */
  filas: (ordenes: OrdenReporte[], entidad: string) => T[];
  kpis: (filas: T[], ordenes: OrdenReporte[]) => Record<string, string>;
  /** Celdas <td> de una fila */
  fila: (t: T, dinero: (n: number) => string) => string;
  /** Fila de total (celdas <td>), opcional */
  pie?: (filas: T[], dinero: (n: number) => string) => string;
  columnas: string[];
  valores: (t: T) => (string | number)[];
}

export function montarReportePeriodo<T>(c: ConfigPeriodo<T>) {
  recargarAlCambiarRol(); // el ejecutivo solo ve sus órdenes
  const desde = q<HTMLInputElement>('[data-desde]');
  const hasta = q<HTMLInputElement>('[data-hasta]');
  const buscar = q<HTMLInputElement>('[data-buscar]');
  const moneda = q<HTMLSelectElement>('[data-moneda]');
  const estado = q<HTMLSelectElement>('[data-estado]');
  const entidad = q<HTMLSelectElement>('[data-entidad]');
  // Igual que NORIA: del primer día del mes a hoy
  const ahora = new Date();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  desde.value = iso(new Date(ahora.getFullYear(), ahora.getMonth(), 1));
  hasta.value = iso(ahora);

  const dinero = (n: number) => `${new Intl.NumberFormat('es-MX', { style: 'currency', currency: moneda.value }).format(n)}`;
  const corta = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
  const nombreEstado = () => estado.selectedOptions[0].textContent!;

  function ordenes() {
    const t = buscar.value.trim();
    return ordenesVisibles().filter(
      (o) =>
        o.moneda === moneda.value &&
        o.estatus !== 'cancelado' &&
        o.estatus !== 'rechazada' &&
        (estado.value === 'todas' || (estado.value === 'aprobadas' ? o.estatus === 'aprobada' : o.estatus === 'pendiente')) &&
        (!desde.value || o.fecha >= desde.value) &&
        (!hasta.value || o.fecha <= hasta.value) &&
        (!t || coincide(t, [o.orden, o.origen])),
    );
  }
  // En la lista, solo empresas o comisionistas de las órdenes que esta persona puede ver
  const visibles = ordenesVisibles();
  for (const op of [...entidad.options]) if (op.value && !c.filas(visibles, op.value).length) op.remove();
  let actuales: T[] = [];
  function render() {
    const os = ordenes();
    actuales = c.filas(os, entidad.value);
    const k = c.kpis(actuales, os);
    for (const [clave, v] of Object.entries(k)) q(`[data-kpi="${clave}"]`).innerHTML = v;
    q('[data-resumen]').innerHTML = `<span class="font-semibold text-fg">${actuales.length} ${actuales.length === 1 ? 'resultado' : 'resultados'}</span> · ${moneda.value} · ${nombreEstado()} · ${desde.value ? corta(desde.value) : 'inicio'} a ${hasta.value ? corta(hasta.value) : 'hoy'}`;
    q('[data-filas]').innerHTML = actuales.map((t) => `<tr class="transition-colors hover:bg-tinte/[0.03]">${c.fila(t, dinero)}</tr>`).join('');
    q('[data-pie]').innerHTML = c.pie && actuales.length > 1 ? `<tr class="border-t border-line bg-tinte/[0.02] font-semibold">${c.pie(actuales, dinero)}</tr>` : '';
    q('[data-vacio]').hidden = actuales.length > 0;
    q('[data-vacio-texto]').textContent = desde.value && hasta.value && desde.value > hasta.value ? 'La fecha de inicio es posterior a la final.' : buscar.value.trim() ? `No hay resultados para “${buscar.value.trim()}” en este período.` : 'No hay resultados en este período con estos filtros.';
    const n = [moneda.value !== 'MXN', estado.value !== 'aprobadas', !!entidad.value].filter(Boolean).length;
    const marca = q('[data-filtros-n]');
    marca.hidden = !n;
    marca.textContent = String(n);
  }

  buscar.addEventListener('input', render);
  for (const el of [desde, hasta, moneda, estado, entidad]) el.addEventListener('change', render);
  q('[data-quitar-filtros]').addEventListener('click', () => {
    moneda.value = 'MXN';
    estado.value = 'aprobadas';
    entidad.value = '';
    render();
  });
  const filtros = q<HTMLDetailsElement>('[data-filtros]');
  document.addEventListener('click', (e) => filtros.open && !filtros.contains(e.target as Node) && (filtros.open = false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') filtros.open = false;
    if (e.key === '/' && !(e.target as HTMLElement).closest('input,select,textarea,dialog')) {
      e.preventDefault();
      buscar.focus();
    }
  });
  q('[data-actualizar]').addEventListener('click', () => {
    render();
    avisar('Reporte actualizado.');
  });
  q('[data-exportar]').addEventListener('click', () => {
    descargarLibro(`${c.nombre.toLowerCase().replace(/\s+/g, '-')}-${hoy()}.xls`, [
      { nombre: c.nombre, columnas: c.columnas, filas: actuales.map(c.valores) },
      {
        nombre: 'Filtros',
        columnas: ['FILTRO', 'VALOR'],
        filas: [
          ['Desde', desde.value || '—'],
          ['Hasta', hasta.value || '—'],
          ['Moneda', moneda.value],
          ['Estado', nombreEstado()],
          ['Búsqueda', buscar.value.trim() || '—'],
          [entidad.closest('label')!.querySelector('span')!.textContent!, entidad.value || 'Todos'],
        ],
      },
    ]);
    avisar(actuales.length === 1 ? 'Se descargó 1 resultado.' : `Se descargaron ${actuales.length} resultados.`);
  });
  render();
}
