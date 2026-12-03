import { leerEleccion } from './consentimiento';

describe('consentimiento de medición', () => {
  it('solo acepta «si» o «no»; cualquier otra cosa vuelve a preguntar', () => {
    expect(leerEleccion('si')).toBe('si');
    expect(leerEleccion('no')).toBe('no');
    expect(leerEleccion(null)).toBeNull();
    expect(leerEleccion('true')).toBeNull();
  });
});
