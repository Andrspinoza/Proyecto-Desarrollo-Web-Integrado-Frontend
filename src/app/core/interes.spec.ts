import { describe, expect, it } from 'vitest';
import { esDeMiInteres } from './interes';

describe('esDeMiInteres', () => {
  it('es corazón cuando la persona es del género que busco', () => {
    expect(esDeMiInteres('FEMALE', 'FEMALE')).toBe(true);
    expect(esDeMiInteres('MALE', 'MALE')).toBe(true);
  });

  it('no es corazón si es de otro género, si busco a todos o si no hay datos', () => {
    expect(esDeMiInteres('FEMALE', 'MALE')).toBe(false);
    expect(esDeMiInteres('EVERYONE', 'FEMALE')).toBe(false);
    expect(esDeMiInteres(null, 'FEMALE')).toBe(false);
    expect(esDeMiInteres('MALE', null)).toBe(false);
  });
});
