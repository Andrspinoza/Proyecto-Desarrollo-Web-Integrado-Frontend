import { CategoriaMercado, MotivoReporte } from './api.models';

export const CATEGORIAS: { valor: CategoriaMercado; texto: string; icono: string }[] = [
  { valor: 'BOOK', texto: 'Libros', icono: 'menu_book' },
  { valor: 'CALCULATOR', texto: 'Calculadoras', icono: 'calculate' },
  { valor: 'LAB_COAT', texto: 'Batas', icono: 'science' },
  { valor: 'ROOM', texto: 'Cuartos', icono: 'bed' },
  { valor: 'CLASS', texto: 'Clases', icono: 'school' },
];

export const MOTIVOS: { valor: MotivoReporte; texto: string }[] = [
  { valor: 'SCAM', texto: 'Parece una estafa' },
  { valor: 'PROHIBITED_ITEM', texto: 'Algo no permitido' },
  { valor: 'INAPPROPRIATE', texto: 'Contenido inapropiado' },
  { valor: 'SPAM', texto: 'Spam' },
  { valor: 'OTHER', texto: 'Otro motivo' },
];

const PISTAS: { valor: CategoriaMercado; palabras: string[] }[] = [
  { valor: 'CALCULATOR', palabras: ['calculadora', 'casio', 'texas', 'hp'] },
  { valor: 'LAB_COAT', palabras: ['bata', 'mandil', 'guardapolvo', 'laboratorio'] },
  { valor: 'ROOM', palabras: ['cuarto', 'habitacion', 'depa', 'departamento', 'alquiler', 'alquilo', 'roomie'] },
  { valor: 'CLASS', palabras: ['clase', 'clases', 'asesoria', 'asesorias', 'tutoria', 'nivelacion', 'enseno'] },
  { valor: 'BOOK', palabras: ['libro', 'libros', 'separata', 'separatas', 'manual', 'edicion', 'novela'] },
];

function sinTildes(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '');
}

function palabrasDe(texto: string): string[] {
  return sinTildes(texto).split(/[^a-z0-9]+/).filter((p) => p !== '');
}

export function sugerirCategoria(texto: string): CategoriaMercado | null {
  const palabras = new Set(palabrasDe(texto));
  return PISTAS.find((p) => p.palabras.some((w) => palabras.has(w)))?.valor ?? null;
}

export function hashtagsDe(texto: string): string[] {
  const vistos = new Set<string>();
  for (const m of texto.matchAll(/#([\p{L}\p{N}_]{2,30})/gu)) {
    vistos.add(sinTildes(m[1]));
    if (vistos.size === 8) break;
  }
  return [...vistos];
}

export function unirHashtags(texto: string): string {
  return palabrasDe(texto.replace(/#/g, ' ')).slice(0, 8).map((p) => `#${p.slice(0, 30)}`).join(' ');
}

export function sinHashtags(texto: string): string {
  return texto.replace(/(^|\s)#[\p{L}\p{N}_]{2,30}/gu, '$1').replace(/[ \t]+/g, ' ').trim();
}

export function textoCategoria(categoria: CategoriaMercado): string {
  return CATEGORIAS.find((c) => c.valor === categoria)?.texto ?? categoria;
}

export function formatoPrecio(centimos: number): string {
  if (centimos === 0) return 'Gratis o a conversar';
  const soles = centimos / 100;
  return `S/ ${Number.isInteger(soles) ? soles : soles.toFixed(2)}`;
}

export function centimosDe(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  const centimos = Math.round(Number(limpio) * 100);
  return centimos <= 10_000_000 ? centimos : null;
}

export function textoEstado(estado: 'ACTIVE' | 'SOLD' | 'REMOVED' | 'HIDDEN'): string {
  switch (estado) {
    case 'ACTIVE': return 'Activa';
    case 'SOLD': return 'Vendida';
    case 'REMOVED': return 'Retirada';
    default: return 'Oculta por reportes';
  }
}
