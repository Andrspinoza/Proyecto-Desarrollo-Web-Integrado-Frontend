import { AvisoApi } from './api.models';
import { destinoAviso, textoAviso } from './avisos-texto';

function aviso(parcial: Partial<AvisoApi>): AvisoApi {
  return { id: 1, kind: 'MESSAGE', actorId: 2, actorName: 'Ana', actorPhotoKey: null, blurred: false, referenceId: null, count: 1, read: false, createdAt: '2026-12-03T12:00:00Z', ...parcial };
}

describe('avisos', () => {
  it('describe cada aviso y agrupa los mensajes con su cantidad', () => {
    expect(textoAviso(aviso({ kind: 'CONNECTION_REQUEST' }))).toBe('Ana te envió una solicitud de conexión');
    expect(textoAviso(aviso({ count: 3 }))).toBe('Ana te escribió (3)');
    expect(textoAviso(aviso({ kind: 'CONFESSION_REPLY', actorId: null, actorName: null, blurred: true }))).toBe('Alguien respondió tu confesión');
  });

  it('la visita al perfil en gratis sale con la inicial e invita a ver quién fue en Premium', () => {
    const borrosa = aviso({ kind: 'PROFILE_VIEW', actorId: null, actorName: 'A…', blurred: true });
    expect(textoAviso(borrosa)).toBe('A… vio tu perfil. ¿Quieres saber quién?');
    expect(destinoAviso(borrosa).ruta).toEqual(['/premium']);
    expect(destinoAviso(aviso({ kind: 'PROFILE_VIEW' })).ruta).toEqual(['/personas', '2']);
  });

  it('cada aviso lleva a su sección', () => {
    expect(destinoAviso(aviso({ kind: 'MESSAGE' }))).toEqual({ ruta: ['/mensajes'], query: { con: 2 } });
    expect(destinoAviso(aviso({ kind: 'MEETUP_INVITATION' })).ruta).toEqual(['/planes']);
    expect(destinoAviso(aviso({ kind: 'CONNECTION_REQUEST' })).ruta).toEqual(['/conexiones']);
  });
});
