/** Descargas de Reportes: CSV (abre en Excel) y libro de Excel con varias hojas (SpreadsheetML). */

type Valor = string | number;

function bajar(contenido: BlobPart, tipo: string, archivo: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  a.download = archivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function descargarCsv(archivo: string, columnas: string[], filas: Valor[][]) {
  const celda = (v: Valor) => (typeof v === 'number' ? v.toFixed(2) : `"${v.replace(/"/g, '""')}"`);
  const csv = '\ufeff' + [columnas, ...filas].map((f) => f.map(celda).join(',')).join('\r\n');
  bajar(csv, 'text/csv;charset=utf-8', archivo);
}

/** Libro de Excel (.xls en XML) con una hoja por elemento: Excel lo abre directo */
export function descargarLibro(archivo: string, hojas: { nombre: string; columnas: string[]; filas: Valor[][] }[]) {
  const x = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const celda = (v: Valor, enc = false) =>
    typeof v === 'number'
      ? `<Cell ss:StyleID="n"><Data ss:Type="Number">${v}</Data></Cell>`
      : `<Cell${enc ? ' ss:StyleID="h"' : ''}><Data ss:Type="String">${x(v)}</Data></Cell>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style><Style ss:ID="n"><NumberFormat ss:Format="#,##0.00"/></Style></Styles>
${hojas
  .map(
    (h) => `<Worksheet ss:Name="${x(h.nombre.slice(0, 31))}"><Table>
<Row>${h.columnas.map((c) => celda(c, true)).join('')}</Row>
${h.filas.map((f) => `<Row>${f.map((v) => celda(v)).join('')}</Row>`).join('\n')}
</Table></Worksheet>`,
  )
  .join('\n')}
</Workbook>`;
  bajar(xml, 'application/vnd.ms-excel', archivo);
}

/** AAAA-MM-DD en la hora de aquí (toISOString da la de Londres: de noche ya marca el día siguiente) */
export const fechaISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoy = () => fechaISO();
