import { campusDe, espaciosDe, lugarDelPlan } from './lugares';

describe('lugares del plan', () => {
  it('ofrece las torres de la sede y los espacios que hay en todas', () => {
    const utp = campusDe('UTP.edu.pe');
    expect(utp?.sigla).toBe('UTP');
    const centro = utp!.sedes.find((s) => s.nombre === 'Lima Centro')!;
    expect(espaciosDe(centro)).toEqual(['Torre Arequipa', 'Casona', 'Torre Petit Thouars', 'Torre Pacífico', 'Cafetería', 'Biblioteca']);
    expect(campusDe('otra.edu.pe')).toBeNull();
    for (const dominio of ['upc.edu.pe', 'utec.edu.pe', 'aloe.ulima.edu.pe', 'usil.pe', 'upn.edu.pe', 'pucp.edu.pe', 'ucvvirtual.edu.pe', 'unmsm.edu.pe', 'uwiener.edu.pe', 'unitru.edu.pe', 'uni.pe']) {
      const campus = campusDe(dominio);
      expect(campus?.sedes.length).toBeGreaterThan(0);
      expect(campus?.sedes.every((s) => s.distrito !== '')).toBe(true);
    }
  });

  it('en el campus arma la dirección con la sede y pide distrito si la sede no lo tiene', () => {
    const centro = campusDe('utp.edu.pe')!.sedes[0];
    expect(lugarDelPlan({ enCampus: true, sigla: 'UTP', sede: centro, espacio: 'Casona', distrito: '', direccion: '' }))
      .toEqual({ name: 'Casona', address: 'UTP · Sede Lima Centro', district: 'Cercado de Lima' });
    const norte = campusDe('utp.edu.pe')!.sedes[1];
    expect(lugarDelPlan({ enCampus: true, sigla: 'UTP', sede: norte, espacio: 'Biblioteca', distrito: '', direccion: '' }))
      .toEqual({ name: 'Biblioteca', address: 'UTP · Sede Lima Norte · Av. Alfredo Mendiola 6377', district: 'Los Olivos' });
    const piura = campusDe('utp.edu.pe')!.sedes.find((s) => s.nombre === 'Piura')!;
    expect(lugarDelPlan({ enCampus: true, sigla: 'UTP', sede: piura, espacio: 'Biblioteca', distrito: '', direccion: '' })).toBeNull();
    expect(lugarDelPlan({ enCampus: true, sigla: 'UTP', sede: piura, espacio: 'Biblioteca', distrito: 'Piura', direccion: '' })?.district).toBe('Piura');
  });

  it('fuera del campus la dirección es opcional', () => {
    expect(lugarDelPlan({ enCampus: false, sigla: '', sede: null, espacio: 'Starbucks Larcomar', distrito: 'Miraflores', direccion: '' }))
      .toEqual({ name: 'Starbucks Larcomar', address: 'Starbucks Larcomar', district: 'Miraflores' });
    expect(lugarDelPlan({ enCampus: false, sigla: '', sede: null, espacio: '', distrito: 'Miraflores', direccion: '' })).toBeNull();
  });
});
