import { HojaReclamacion, errorDeReclamo } from './reclamaciones';

const base: HojaReclamacion = {
  fullName: 'Ana Pérez', documentType: 'DNI', documentNumber: '12345678', address: 'Av. Lima 123', phone: '987654321',
  email: 'ana@correo.pe', guardianName: '', item: 'SERVICE', monto: '4,90', itemDescription: 'Plan Campus', kind: 'CLAIM',
  detail: 'No se activó mi plan pagado.', request: 'Activarlo.',
};

describe('libro de reclamaciones', () => {
  it('arma la hoja con el monto en céntimos y sin apoderado si está vacío', () => {
    const hoja = errorDeReclamo(base);
    expect(typeof hoja).toBe('object');
    expect(hoja).toEqual(expect.objectContaining({ amountCents: 490, guardianName: null }));
    expect(errorDeReclamo({ ...base, monto: '' })).toEqual(expect.objectContaining({ amountCents: null }));
  });

  it('explica qué falta', () => {
    expect(errorDeReclamo({ ...base, documentNumber: '123' })).toBe('El DNI tiene 8 dígitos.');
    expect(errorDeReclamo({ ...base, email: 'ana' })).toBe('Escribe un correo válido.');
    expect(errorDeReclamo({ ...base, monto: 'cinco' })).toBe('Escribe el monto como 4.90 o déjalo vacío.');
    expect(errorDeReclamo({ ...base, detail: 'corto' })).toBe('Cuéntanos qué pasó (al menos 10 caracteres).');
  });
});
