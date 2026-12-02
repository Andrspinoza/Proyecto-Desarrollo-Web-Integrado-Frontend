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
