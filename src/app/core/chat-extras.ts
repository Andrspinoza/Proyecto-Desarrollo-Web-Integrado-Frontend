import { MedioChatApi, ObjetivoReaccion, ReaccionApi } from './api.models';

export const STICKERS: { codigo: string; simbolo: string }[] = [
  { codigo: 'wave', simbolo: '👋' },
  { codigo: 'party', simbolo: '🥳' },
  { codigo: 'cool', simbolo: '😎' },
  { codigo: 'love', simbolo: '😍' },
  { codigo: 'laugh', simbolo: '😂' },
  { codigo: 'cry', simbolo: '😭' },
  { codigo: 'fire', simbolo: '🔥' },
  { codigo: 'study', simbolo: '📚' },
  { codigo: 'coffee', simbolo: '☕' },
  { codigo: 'thumbs', simbolo: '👍' },
  { codigo: 'think', simbolo: '🤔' },
  { codigo: 'sleep', simbolo: '😴' },
];

export const REACCIONES: { clave: string; simbolo: string }[] = [
  { clave: 'like', simbolo: '👍' },
  { clave: 'love', simbolo: '❤️' },
  { clave: 'laugh', simbolo: '😂' },
  { clave: 'wow', simbolo: '😮' },
  { clave: 'sad', simbolo: '😢' },
  { clave: 'fire', simbolo: '🔥' },
];

export function simboloDeSticker(codigo: string | null): string {
  return STICKERS.find((s) => s.codigo === codigo)?.simbolo ?? '❔';
}

export function simboloDeReaccion(clave: string): string {
  return REACCIONES.find((r) => r.clave === clave)?.simbolo ?? '';
}

export function claveReaccion(objetivo: ObjetivoReaccion, id: number): string {
  return `${objetivo}:${id}`;
}

export function aplicarReaccion(actuales: Record<string, ReaccionApi[]>, nueva: ReaccionApi): Record<string, ReaccionApi[]> {
  const clave = claveReaccion(nueva.target, nueva.targetId);
  const resto = (actuales[clave] ?? []).filter((r) => r.reactorId !== nueva.reactorId);
  return { ...actuales, [clave]: nueva.emoji === null ? resto : [...resto, nueva] };
}

export function agruparReacciones(lista: ReaccionApi[]): { clave: string; simbolo: string; cantidad: number }[] {
  const cuentas = new Map<string, number>();
  for (const r of lista) if (r.emoji) cuentas.set(r.emoji, (cuentas.get(r.emoji) ?? 0) + 1);
  return [...cuentas.entries()].map(([clave, cantidad]) => ({ clave, simbolo: simboloDeReaccion(clave), cantidad }));
}

export function unirMedios(actuales: MedioChatApi[], nuevo: MedioChatApi): MedioChatApi[] {
  return [...actuales.filter((m) => m.id !== nuevo.id), nuevo];
}

export function tipoDeAudioSoportado(esSoportado: (tipo: string) => boolean): string | null {
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(esSoportado) ?? null;
}
