import { confesionValida, textoRespuestas } from './confesiones';

describe('confesiones', () => {
  it('acepta de 10 a 500 caracteres sin contar los espacios de los bordes', () => {
    expect(confesionValida('corto')).toBe(false);
    expect(confesionValida('   suficiente   ')).toBe(true);
    expect(confesionValida('a'.repeat(500))).toBe(true);
    expect(confesionValida('a'.repeat(501))).toBe(false);
  });

  it('cuenta las respuestas en singular y plural', () => {
    expect(textoRespuestas(0)).toBe('Sin respuestas');
    expect(textoRespuestas(1)).toBe('1 respuesta');
    expect(textoRespuestas(4)).toBe('4 respuestas');
  });
});
