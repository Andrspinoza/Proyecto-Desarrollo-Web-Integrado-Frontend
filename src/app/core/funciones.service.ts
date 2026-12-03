import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';
import { Api } from './api.service';

export const REFRESCO_FUNCIONES_MS = 60_000;

export function tocaRefrescar(ultimaCarga: number, ahora: number): boolean {
  return ultimaCarga === 0 || ahora - ultimaCarga >= REFRESCO_FUNCIONES_MS;
}

@Injectable({ providedIn: 'root' })
export class Funciones {
  private readonly api = inject(Api);
  private readonly mapa = signal<Record<string, boolean>>({});
  private ultimaCarga = 0;

  cargar(): Observable<Record<string, boolean>> {
    return this.api.funciones().pipe(
      tap((m) => {
        this.mapa.set(m);
        this.ultimaCarga = Date.now();
      }),
    );
  }

  asegurar(): Observable<void> {
    if (this.ultimaCarga !== 0) return of(undefined);
    return new Observable<void>((suscriptor) => {
      this.cargar().subscribe({
        next: () => suscriptor.next(undefined),
        error: () => suscriptor.next(undefined),
        complete: () => suscriptor.complete(),
      });
    }).pipe(map(() => undefined));
  }

  refrescar(): void {
    if (!tocaRefrescar(this.ultimaCarga, Date.now())) return;
    this.cargar().subscribe({ error: () => undefined });
  }

  activa(nombre: string): boolean {
    return this.mapa()[nombre] === true;
  }
}
