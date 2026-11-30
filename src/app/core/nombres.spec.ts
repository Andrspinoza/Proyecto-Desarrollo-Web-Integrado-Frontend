import { describe, expect, it } from 'vitest';
import { formatearNombre, nombreValido } from './nombres';

describe('formatearNombre', () => {
  it('pone mayúscula al inicio de cada palabra y minúsculas en el resto', () => {
    expect(formatearNombre('maría JOSÉ')).toBe('María José');
    expect(formatearNombre('ñique')).toBe('Ñique');
  });

  it('quita números, símbolos y espacios repetidos', () => {
    expect(formatearNombre(' ana2  lu.cía')).toBe('Ana Lucía');
  });

  it('acepta apóstrofo y pone mayúscula después de él, pero quita el guion', () => {
    expect(formatearNombre('o’brien')).toBe("O'Brien");
    expect(formatearNombre('pérez-rojas')).toBe('Pérezrojas');
  });

  it('deja escribir el espacio para la siguiente palabra', () => {
    expect(formatearNombre('ana ')).toBe('Ana ');
  });
});

describe('nombreValido', () => {
  it('acepta palabras que empiezan con mayúscula', () => {
    expect(nombreValido('Ana')).toBe(true);
    expect(nombreValido('Ángela De La Cruz')).toBe(true);
    expect(nombreValido(' Ana ')).toBe(true);
    expect(nombreValido("Liam O'Brien")).toBe(true);
  });

  it('rechaza minúsculas al inicio, todo en mayúsculas, números y una sola letra', () => {
    for (const valor of ['ana', 'ANA', 'AnA', 'María josé', 'Ana2', 'A', '', 'Ana-María', "O'brien", "'Brien"])
      expect(nombreValido(valor)).toBe(false);
  });
});
