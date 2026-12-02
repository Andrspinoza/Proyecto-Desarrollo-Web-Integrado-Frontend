import { MedioChatApi, ReaccionApi } from './api.models';
import { agruparReacciones, aplicarReaccion, simboloDeReaccion, simboloDeSticker, tipoDeAudioSoportado, unirMedios } from './chat-extras';

function reaccion(reactorId: number, emoji: string | null): ReaccionApi {
  return { target: 'MESSAGE', targetId: 10, reactorId, emoji };
}

describe('chat-extras', () => {
  it('traduce el código del sticker y de la reacción a su símbolo', () => {
    expect(simboloDeSticker('fire')).toBe('🔥');
    expect(simboloDeSticker('desconocido')).toBe('❔');
    expect(simboloDeReaccion('love')).toBe('❤️');
  });

  it('una reacción nueva reemplaza la anterior de la misma persona y una vacía la quita', () => {
    let estado = aplicarReaccion({}, reaccion(1, 'like'));
    estado = aplicarReaccion(estado, reaccion(2, 'love'));
    estado = aplicarReaccion(estado, reaccion(1, 'fire'));
    expect(estado['MESSAGE:10'].map((r) => r.emoji).sort()).toEqual(['fire', 'love']);

    estado = aplicarReaccion(estado, reaccion(1, null));
    expect(estado['MESSAGE:10'].length).toBe(1);
  });

  it('agrupa las reacciones iguales con su cantidad', () => {
    const grupos = agruparReacciones([reaccion(1, 'like'), reaccion(2, 'like'), reaccion(3, 'fire')]);
    expect(grupos.find((g) => g.clave === 'like')?.cantidad).toBe(2);
    expect(grupos.find((g) => g.clave === 'fire')?.simbolo).toBe('🔥');
  });

  it('actualiza un medio ya conocido en vez de duplicarlo', () => {
    const base: MedioChatApi = { id: 5, senderId: 1, recipientId: 2, kind: 'PHOTO_ONCE', stickerCode: null, seen: false, mine: true, createdAt: '2026-12-01T12:00:00Z' };
    const lista = unirMedios([base], { ...base, seen: true });
    expect(lista.length).toBe(1);
    expect(lista[0].seen).toBe(true);
  });

  it('elige el primer tipo de audio que el navegador soporta', () => {
    expect(tipoDeAudioSoportado((t) => t === 'audio/mp4')).toBe('audio/mp4');
    expect(tipoDeAudioSoportado((t) => t.startsWith('audio/webm'))).toBe('audio/webm;codecs=opus');
    expect(tipoDeAudioSoportado(() => false)).toBeNull();
  });
});
