import { describe, expect, it } from 'vitest';
import { MensajeComunidadApi } from '../../core/api.models';
import { agregarMensaje } from './comunidad';

const mensaje = (id: number, sentAt: string): MensajeComunidadApi => ({ id, communityId: 5, authorId: 10, content: `m${id}`, sentAt });

describe('agregarMensaje', () => {
  it('agrega el mensaje nuevo al final', () => {
    const lista = agregarMensaje([mensaje(1, '2026-11-30T12:00:00Z')], mensaje(2, '2026-11-30T12:01:00Z'));
    expect(lista.map((m) => m.id)).toEqual([1, 2]);
  });

  it('no duplica un mensaje que llega por REST y por WebSocket', () => {
    const lista = [mensaje(1, '2026-11-30T12:00:00Z')];
    expect(agregarMensaje(lista, mensaje(1, '2026-11-30T12:00:00Z'))).toBe(lista);
  });

  it('ordena por hora aunque lleguen desordenados', () => {
    const lista = agregarMensaje([mensaje(2, '2026-11-30T12:01:00Z')], mensaje(1, '2026-11-30T12:00:00Z'));
    expect(lista.map((m) => m.id)).toEqual([1, 2]);
  });
});
