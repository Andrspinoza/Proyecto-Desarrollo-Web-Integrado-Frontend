import { MomentoApi } from './api.models';
import { estadoDe, horasRestantes, ladoReducido } from './momentos';

function momento(id: number, seenByMe: boolean): MomentoApi {
  return {
    id,
    authorId: 1,
    authorName: 'Ana',
    authorPhotoUrl: null,
    text: 'Hola',
    photoUrl: null,
    createdAt: '2026-12-01T12:00:00Z',
    expiresAt: '2026-12-02T12:00:00Z',
    mine: false,
    fromConnection: false,
    seenByMe,
  };
}

describe('momentos', () => {
  it('reduce una imagen grande al lado máximo conservando la proporción', () => {
    expect(ladoReducido(4000, 2000)).toEqual({ ancho: 1080, alto: 540 });
    expect(ladoReducido(1000, 3000)).toEqual({ ancho: 360, alto: 1080 });
  });

  it('no agranda una imagen pequeña', () => {
    expect(ladoReducido(800, 600)).toEqual({ ancho: 800, alto: 600 });
  });

  it('calcula las horas que le quedan y nunca baja de cero', () => {
    const vence = '2026-12-02T12:00:00Z';
    expect(horasRestantes(vence, Date.parse('2026-12-01T12:00:00Z'))).toBe(24);
    expect(horasRestantes(vence, Date.parse('2026-12-02T11:30:00Z'))).toBe(1);
    expect(horasRestantes(vence, Date.parse('2026-12-03T00:00:00Z'))).toBe(0);
  });

  it('el aro es nuevo si falta ver alguno, vista si todos se vieron y ninguno sin momentos', () => {
    expect(estadoDe([])).toBe('ninguna');
    expect(estadoDe([momento(1, true), momento(2, false)])).toBe('nueva');
    expect(estadoDe([momento(1, true), momento(2, true)])).toBe('vista');
  });
});
