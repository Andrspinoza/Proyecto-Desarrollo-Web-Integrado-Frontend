import { MotivoConfesion } from './api.models';

export const MIN_CONFESION = 10;
export const MAX_CONFESION = 500;
export const MAX_RESPUESTA = 300;

export const MOTIVOS_CONFESION: { valor: MotivoConfesion; texto: string }[] = [
  { valor: 'HARASSMENT', texto: 'Acoso o burla' },
  { valor: 'HATE', texto: 'Odio o discriminación' },
  { valor: 'PRIVATE_INFO', texto: 'Datos privados de alguien' },
  { valor: 'SEXUAL', texto: 'Contenido sexual' },
  { valor: 'SELF_HARM', texto: 'Autolesión' },
  { valor: 'SPAM', texto: 'Spam' },
  { valor: 'OTHER', texto: 'Otro motivo' },
];

export function confesionValida(texto: string): boolean {
  const largo = texto.trim().length;
  return largo >= MIN_CONFESION && largo <= MAX_CONFESION;
}

export function textoRespuestas(cantidad: number): string {
  if (cantidad === 0) return 'Sin respuestas';
  return cantidad === 1 ? '1 respuesta' : `${cantidad} respuestas`;
}
