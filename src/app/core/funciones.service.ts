import { Injectable, inject, signal } from '@angular/core';
import { catchError, of, tap } from 'rxjs';
import { Api } from './api.service';

@Injectable({ providedIn: 'root' })
export class Funciones {
  private readonly api = inject(Api);
  private readonly mapa = signal<Record<string, boolean>>({});

  cargar() {
    return this.api.funciones().pipe(
      catchError(() => of({} as Record<string, boolean>)),
      tap((m) => this.mapa.set(m)),
    );
  }

  activa(nombre: string): boolean {
    return this.mapa()[nombre] === true;
  }
}
