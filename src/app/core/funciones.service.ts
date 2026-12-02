import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Api } from './api.service';

@Injectable({ providedIn: 'root' })
export class Funciones {
  private readonly api = inject(Api);
  private readonly mapa = signal<Record<string, boolean>>({});
  private cargada = false;

  cargar(): Observable<Record<string, boolean>> {
    return this.api.funciones().pipe(
      catchError(() => of({} as Record<string, boolean>)),
      tap((m) => {
        this.mapa.set(m);
        this.cargada = true;
      }),
    );
  }

  asegurar(): Observable<void> {
    return this.cargada ? of(undefined) : this.cargar().pipe(map(() => undefined));
  }

  activa(nombre: string): boolean {
    return this.mapa()[nombre] === true;
  }
}
