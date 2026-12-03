import { siguienteIndice } from './carrusel-fotos';

describe('carrusel de fotos', () => {
  it('avanza y retrocede sin salirse de las fotos', () => {
    expect(siguienteIndice(0, 3, 1)).toBe(1);
    expect(siguienteIndice(2, 3, 1)).toBe(2);
    expect(siguienteIndice(0, 3, -1)).toBe(0);
    expect(siguienteIndice(0, 0, 1)).toBe(0);
  });
});
