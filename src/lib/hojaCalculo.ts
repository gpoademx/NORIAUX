/**
 * Lee la primera hoja de un Excel (.xlsx) o un CSV en el navegador, sin librerías:
 * un .xlsx es un zip con XML; se descomprime con DecompressionStream y se lee con DOMParser.
 * Devuelve las filas como texto. El .xls antiguo (binario) no se puede leer: se pide guardarlo como .xlsx o .csv.
 */
export class ErrorHoja extends Error {}

export async function leerHoja(archivo: File): Promise<string[][]> {
  const nombre = archivo.name.toLowerCase();
  if (nombre.endsWith('.csv') || nombre.endsWith('.txt') || archivo.type === 'text/csv') return leerCsv(await archivo.text());
  if (nombre.endsWith('.xlsx')) return leerXlsx(new Uint8Array(await archivo.arrayBuffer()));
  if (nombre.endsWith('.xls')) throw new ErrorHoja('Este archivo es de un Excel antiguo (.xls). Ábrelo y guárdalo como .xlsx o .csv.');
  throw new ErrorHoja('Elige un archivo de Excel (.xlsx) o .csv.');
}

// ---------- CSV ----------
export function leerCsv(texto: string): string[][] {
  const t = texto.replace(/^\ufeff/, '');
  const primera = t.split(/\r?\n/, 1)[0] ?? '';
  const sep = [';', '\t', ','].map((s) => [s, primera.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = '';
  let comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') (celda += '"'), i++;
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) fila.push(celda), (celda = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(celda);
      filas.push(fila);
      (fila = []), (celda = '');
    } else celda += c;
  }
  if (celda || fila.length) fila.push(celda), filas.push(fila);
  return filas.filter((f) => f.some((c) => c.trim()));
}

// ---------- XLSX ----------
async function leerXlsx(bytes: Uint8Array): Promise<string[][]> {
  const zip = abrirZip(bytes);
  const texto = async (ruta: string) => {
    const e = zip.get(ruta);
    return e ? new TextDecoder().decode(await e()) : null;
  };
  const xml = (s: string) => new DOMParser().parseFromString(s, 'application/xml');

  // Textos compartidos
  const compartidos: string[] = [];
  const ss = await texto('xl/sharedStrings.xml');
  if (ss) for (const si of Array.from(xml(ss).getElementsByTagName('si'))) compartidos.push(Array.from(si.getElementsByTagName('t')).map((t) => t.textContent ?? '').join(''));

  // Primera hoja del libro
  let ruta = 'xl/worksheets/sheet1.xml';
  const libro = await texto('xl/workbook.xml');
  const rels = await texto('xl/_rels/workbook.xml.rels');
  if (libro && rels) {
    const hoja = xml(libro).getElementsByTagName('sheet')[0];
    const id = hoja?.getAttribute('r:id') ?? hoja?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const rel = Array.from(xml(rels).getElementsByTagName('Relationship')).find((r) => r.getAttribute('Id') === id);
    const destino = rel?.getAttribute('Target');
    if (destino) ruta = destino.startsWith('/') ? destino.slice(1) : `xl/${destino.replace(/^\.\//, '')}`;
  }
  const hojaXml = await texto(ruta);
  if (!hojaXml) throw new ErrorHoja('No encontramos ninguna hoja en el archivo.');

  const filas: string[][] = [];
  for (const row of Array.from(xml(hojaXml).getElementsByTagName('row'))) {
    const fila: string[] = [];
    for (const c of Array.from(row.getElementsByTagName('c'))) {
      const col = columna(c.getAttribute('r') ?? '') ?? fila.length;
      const tipo = c.getAttribute('t');
      const v = c.getElementsByTagName('v')[0]?.textContent ?? '';
      let valor = v;
      if (tipo === 's') valor = compartidos[Number(v)] ?? '';
      else if (tipo === 'inlineStr') valor = Array.from(c.getElementsByTagName('t')).map((t) => t.textContent ?? '').join('');
      else if (tipo === 'b') valor = v === '1' ? 'VERDADERO' : 'FALSO';
      while (fila.length < col) fila.push('');
      fila[col] = valor;
    }
    if (fila.some((x) => x.trim())) filas.push(fila);
  }
  return filas;
}

/** "C12" → 2 */
function columna(ref: string) {
  const letras = ref.match(/^[A-Z]+/)?.[0];
  if (!letras) return null;
  return [...letras].reduce((n, l) => n * 26 + (l.charCodeAt(0) - 64), 0) - 1;
}

/** Índice del zip: ruta → función que devuelve el contenido descomprimido */
function abrirZip(b: Uint8Array) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let fin = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--)
    if (dv.getUint32(i, true) === 0x06054b50) {
      fin = i;
      break;
    }
  if (fin < 0) throw new ErrorHoja('El archivo no es un Excel válido (.xlsx).');
  const total = dv.getUint16(fin + 10, true);
  let p = dv.getUint32(fin + 16, true);
  const mapa = new Map<string, () => Promise<Uint8Array>>();
  for (let n = 0; n < total; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const metodo = dv.getUint16(p + 10, true);
    const tam = dv.getUint32(p + 20, true);
    const largo = dv.getUint16(p + 28, true);
    const extra = dv.getUint16(p + 30, true);
    const coment = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const ruta = new TextDecoder().decode(b.subarray(p + 46, p + 46 + largo));
    mapa.set(ruta, async () => {
      const inicio = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
      const datos = b.subarray(inicio, inicio + tam);
      if (metodo === 0) return datos;
      if (metodo !== 8) throw new ErrorHoja('El Excel usa una compresión que no podemos leer. Guárdalo como .csv.');
      const flujo = new Blob([datos as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(flujo).arrayBuffer());
    });
    p += 46 + largo + extra + coment;
  }
  return mapa;
}
