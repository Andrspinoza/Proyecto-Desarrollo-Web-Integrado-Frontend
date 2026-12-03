import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';

export type EleccionMedicion = 'si' | 'no';

export const CLAVE_MEDICION = 'quesale.medicion';

export function leerEleccion(valor: string | null): EleccionMedicion | null {
  return valor === 'si' || valor === 'no' ? valor : null;
}

@Injectable({ providedIn: 'root' })
export class Consentimiento {
  readonly disponible = Boolean(environment.posthogKey);
  readonly eleccion = signal<EleccionMedicion | null>(this.leer());
  readonly preguntar = signal(this.disponible && this.eleccion() === null);

  elegir(valor: EleccionMedicion): void {
    this.eleccion.set(valor);
    this.preguntar.set(false);
    try {
      localStorage.setItem(CLAVE_MEDICION, valor);
    } catch {
      return;
    }
  }

  preguntarOtraVez(): void {
    if (this.disponible) this.preguntar.set(true);
  }

  private leer(): EleccionMedicion | null {
    try {
      return leerEleccion(localStorage.getItem(CLAVE_MEDICION));
    } catch {
      return null;
    }
  }
}
