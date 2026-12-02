import { archivoValido, estrellas, extensionDe, textoTipoMaterial } from './academico';

describe('academico', () => {
  it('dibuja de 0 a 5 estrellas redondeando el promedio', () => {
    expect(estrellas(4.4)).toBe('★★★★☆');
    expect(estrellas(4.6)).toBe('★★★★★');
    expect(estrellas(0)).toBe('☆☆☆☆☆');
  });

  it('acepta solo PDF, JPG o PNG de hasta 1 MB', () => {
    expect(archivoValido('application/pdf', 1000)).toBeNull();
    expect(archivoValido('application/zip', 1000)).toContain('PDF');
    expect(archivoValido('image/png', 2_000_000)).toContain('1 MB');
  });

  it('nombra el tipo de material y la extensión del archivo', () => {
    expect(textoTipoMaterial('SLIDES')).toBe('Diapositivas');
    expect(extensionDe('application/pdf')).toBe('pdf');
    expect(extensionDe('image/jpeg')).toBe('jpg');
  });
});
