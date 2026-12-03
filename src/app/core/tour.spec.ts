import { claveTour, pasosDe, tipoDeTour } from './tour';

describe('tour', () => {
  it('a quien ya tenía cuenta le muestra las novedades y a quien recién se registra, el tour completo', () => {
    expect(tipoDeTour('2026-11-20T10:00:00Z')).toBe('novedades');
    expect(tipoDeTour('2026-12-05T10:00:00Z')).toBe('nuevo');
    expect(tipoDeTour(null)).toBe('novedades');
  });

  it('empieza con el saludo que corresponde y omite funciones apagadas', () => {
    const novedades = pasosDe('novedades', () => false);
    expect(novedades[0].titulo).toBe('¡Qué bueno tenerte de vuelta!');
    expect(novedades.some((p) => p.titulo === 'Mercado')).toBe(false);
    const nuevo = pasosDe('nuevo', () => true);
    expect(nuevo[0].titulo).toBe('¡Bienvenido a ¿Qué sale?!');
    expect(nuevo.some((p) => p.titulo === 'Mercado')).toBe(true);
  });

  it('guarda el tour visto por cuenta', () => {
    expect(claveTour(7)).toBe('quesale.tour.v1.7');
  });
});
