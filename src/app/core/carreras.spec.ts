import { CARRERAS_GENERALES, carreraValida, carrerasDe } from './carreras';

describe('carreras por universidad', () => {
  it('la UTP tiene sus carreras y no carreras que no ofrece', () => {
    const utp = carrerasDe('utp.edu.pe');
    expect(utp).toContain('Ingeniería de Software');
    expect(utp).toContain('Medicina Humana');
    expect(utp).not.toContain('Ingeniería Nuclear');
    expect(carreraValida('Ingeniería Nuclear', utp)).toBe(false);
    expect(carreraValida('Ingeniería Industrial', utp)).toBe(true);
  });

  it('las demás universidades usan la lista general, ordenada', () => {
    const otra = carrerasDe('upc.edu.pe');
    expect(otra.length).toBe(CARRERAS_GENERALES.length);
    expect(otra[0]).toBe('Administración');
    expect(otra).not.toContain('Ingeniería Nuclear');
  });
});
