import { MotivoAcademico, TipoMaterial } from './api.models';

export const TIPOS_MATERIAL: { valor: TipoMaterial; texto: string }[] = [
  { valor: 'NOTES', texto: 'Apuntes' },
  { valor: 'SUMMARY', texto: 'Resumen' },
  { valor: 'SLIDES', texto: 'Diapositivas' },
  { valor: 'PRACTICE', texto: 'Práctica' },
  { valor: 'OTHER', texto: 'Otro' },
];

export const MOTIVOS_ACADEMICOS: { valor: MotivoAcademico; texto: string }[] = [
  { valor: 'WRONG_INFO', texto: 'Información falsa' },
  { valor: 'OFFENSIVE', texto: 'Ofensivo' },
  { valor: 'PRIVATE_INFO', texto: 'Datos privados' },
  { valor: 'CHEATING', texto: 'Trampa o venta de trabajos' },
  { valor: 'SPAM', texto: 'Spam' },
  { valor: 'OTHER', texto: 'Otro motivo' },
];

export const ARCHIVOS_PERMITIDOS = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_ARCHIVO = 1_048_576;

export function textoTipoMaterial(tipo: TipoMaterial): string {
  return TIPOS_MATERIAL.find((t) => t.valor === tipo)?.texto ?? tipo;
}

export function estrellas(valor: number): string {
  const llenas = Math.round(valor);
  return '★'.repeat(llenas) + '☆'.repeat(Math.max(0, 5 - llenas));
}

export function archivoValido(tipo: string, tamano: number): string | null {
  if (!ARCHIVOS_PERMITIDOS.includes(tipo)) return 'Sube un PDF, JPG o PNG.';
  if (tamano > MAX_ARCHIVO) return 'El archivo debe pesar como máximo 1 MB.';
  return null;
}

export function extensionDe(tipo: string): string {
  return tipo === 'application/pdf' ? 'pdf' : tipo === 'image/png' ? 'png' : 'jpg';
}
