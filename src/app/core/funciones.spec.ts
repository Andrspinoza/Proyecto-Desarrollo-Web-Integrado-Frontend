import { REFRESCO_FUNCIONES_MS, tocaRefrescar } from './funciones.service';

describe('funciones', () => {
  it('vuelve a pedir las banderas si nunca cargaron o pasó un minuto, para que una pestaña abierta vea las funciones nuevas', () => {
    expect(tocaRefrescar(0, 1000)).toBe(true);
    expect(tocaRefrescar(1000, 1000 + REFRESCO_FUNCIONES_MS - 1)).toBe(false);
    expect(tocaRefrescar(1000, 1000 + REFRESCO_FUNCIONES_MS)).toBe(true);
  });
});
