import { describe, expect, it } from 'vitest';
import { Universidad } from '../core/api.models';
import { filtrarUniversidades } from './selector-universidad';

const universidades: Universidad[] = [
  { id: 1, name: 'Universidad Tecnológica del Perú', emailDomain: 'utp.edu.pe', active: true },
  { id: 2, name: 'Universidad Nacional Mayor de San Marcos', emailDomain: 'unmsm.edu.pe', active: true },
  { id: 3, name: 'Pontificia Universidad Católica del Perú', emailDomain: 'pucp.edu.pe', active: true },
];

describe('filtrarUniversidades', () => {
  it('sin búsqueda devuelve todas', () => {
    expect(filtrarUniversidades(universidades, '  ')).toHaveLength(3);
  });

  it('busca por sigla sin importar mayúsculas', () => {
    expect(filtrarUniversidades(universidades, 'utp').map((u) => u.id)).toEqual([1]);
  });

  it('busca por nombre sin importar tildes', () => {
    expect(filtrarUniversidades(universidades, 'catolica').map((u) => u.id)).toEqual([3]);
    expect(filtrarUniversidades(universidades, 'san marcos').map((u) => u.id)).toEqual([2]);
  });

  it('devuelve vacío si nada coincide', () => {
    expect(filtrarUniversidades(universidades, 'harvard')).toEqual([]);
  });
});
