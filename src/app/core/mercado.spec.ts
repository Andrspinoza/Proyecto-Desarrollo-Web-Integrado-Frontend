import { centimosDe, formatoPrecio, hashtagsDe, sinHashtags, sugerirCategoria, textoCategoria, textoEstado, unirHashtags } from './mercado';

describe('mercado', () => {
  it('sugiere el tipo según lo que escribe la persona', () => {
    expect(sugerirCategoria('Vendo calculadora Casio fx-991')).toBe('CALCULATOR');
    expect(sugerirCategoria('Alquilo habitación cerca al campus')).toBe('ROOM');
    expect(sugerirCategoria('Libro de Cálculo #stewart')).toBe('BOOK');
    expect(sugerirCategoria('Algo raro')).toBeNull();
  });

  it('lee y arma los hashtags sin tildes ni repetidos', () => {
    expect(hashtagsDe('Libro #Cálculo #ingeniería #calculo')).toEqual(['calculo', 'ingenieria']);
    expect(unirHashtags('cálculo #UTP  ciclo1')).toBe('#calculo #utp #ciclo1');
    expect(unirHashtags('   ')).toBe('');
    expect(sinHashtags('Casi nuevo\n\n#calculo #utp')).toBe('Casi nuevo');
  });

  it('muestra el precio en soles, sin decimales si es entero', () => {
    expect(formatoPrecio(6000)).toBe('S/ 60');
    expect(formatoPrecio(4550)).toBe('S/ 45.50');
    expect(formatoPrecio(0)).toBe('Gratis o a conversar');
  });

  it('convierte lo que escribe la persona a céntimos y rechaza lo inválido', () => {
    expect(centimosDe('60')).toBe(6000);
    expect(centimosDe('45,5')).toBe(4550);
    expect(centimosDe(' 12.99 ')).toBe(1299);
    expect(centimosDe('abc')).toBeNull();
    expect(centimosDe('-5')).toBeNull();
    expect(centimosDe('1.234')).toBeNull();
    expect(centimosDe('999999999')).toBeNull();
  });

  it('nombra las categorías y los estados', () => {
    expect(textoCategoria('LAB_COAT')).toBe('Batas');
    expect(textoCategoria('CLASS')).toBe('Clases');
    expect(textoEstado('HIDDEN')).toBe('Oculta por reportes');
    expect(textoEstado('SOLD')).toBe('Vendida');
  });
});
