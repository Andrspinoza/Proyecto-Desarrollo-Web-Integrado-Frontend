import { describe, expect, it } from 'vitest';
import { PlanApi } from '../core/api.models';
import { beneficiosDe } from '../pages/premium/premium';
import { textoPista } from './visitantes';
import { titularVisitas } from './visitantes';

describe('titularVisitas', () => {
  it('avisa cuando nadie vio el perfil', () => {
    expect(titularVisitas(0, 0)).toBe('Todavía nadie vio tu perfil');
  });

  it('cuenta personas y veces en total', () => {
    expect(titularVisitas(1, 1)).toBe('1 persona vio tu perfil');
    expect(titularVisitas(3, 5)).toBe('3 personas vieron tu perfil, 5 veces en total');
  });
});

describe('beneficiosDe', () => {
  const plan = (id: PlanApi['plan']) => ({ plan: id, dailyConnectionRequests: 5, dailyMeetupRequests: 3, activeOrganizedMeetups: 1 }) as PlanApi;

  it('Campus Pro no repite la lista de Campus', () => {
    const pro = beneficiosDe(plan('CAMPUS_PRO'));
    expect(pro[0]).toBe('Todo lo del plan Campus');
    expect(pro).not.toContain('Solicitudes de conexión sin límite');
  });

  it('Campus ofrece ver quién vio el perfil', () => {
    expect(beneficiosDe(plan('CAMPUS'))[0]).toBe('Ves quién vio tu perfil y cuántas veces');
  });
});

describe('pistas de visitas', () => {
  it('describe a la persona sin decir quién es', () => {
    expect(textoPista({ initial: 'A', gender: 'FEMALE', sameUniversity: true, lastViewedAt: '' })).toBe('Una chica de tu universidad, A…');
    expect(textoPista({ initial: 'J', gender: null, sameUniversity: false, lastViewedAt: '' })).toBe('Alguien de otra universidad, J…');
  });
});
