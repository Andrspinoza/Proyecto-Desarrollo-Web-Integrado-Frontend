import { Genero, Preferencia } from './api.models';

export function esDeMiInteres(miPreferencia: Preferencia | null | undefined, suGenero: Genero | null | undefined): boolean {
  if (!suGenero || !miPreferencia || miPreferencia === 'EVERYONE') return false;
  return miPreferencia === suGenero;
}
