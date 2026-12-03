import { BusquedaReciente, MAXIMO_RECIENTES, agregarReciente } from './busquedas-recientes';

describe('búsquedas recientes', () => {
  it('pone la última arriba, sin repetir a la misma persona ni el mismo texto', () => {
    let lista: BusquedaReciente[] = [];
    lista = agregarReciente(lista, { tipo: 'persona', id: 2, nombre: 'Ana' });
    lista = agregarReciente(lista, { tipo: 'texto', texto: 'Ingeniería' });
    lista = agregarReciente(lista, { tipo: 'persona', id: 2, nombre: 'Ana' });
    lista = agregarReciente(lista, { tipo: 'texto', texto: 'ingeniería' });
    expect(lista).toEqual([{ tipo: 'texto', texto: 'ingeniería' }, { tipo: 'persona', id: 2, nombre: 'Ana' }]);
  });

  it('guarda como máximo las últimas búsquedas', () => {
    let lista: BusquedaReciente[] = [];
    for (let i = 1; i <= 12; i++) lista = agregarReciente(lista, { tipo: 'persona', id: i, nombre: `P${i}` });
    expect(lista.length).toBe(MAXIMO_RECIENTES);
    expect(lista[0]).toEqual({ tipo: 'persona', id: 12, nombre: 'P12' });
  });
});
