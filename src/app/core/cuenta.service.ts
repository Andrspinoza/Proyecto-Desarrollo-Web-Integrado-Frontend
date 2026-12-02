import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { Api } from './api.service';
import { EliminacionApi, TerminosApi } from './api.models';

export const VERSION_TERMINOS = '2026-12-02';

@Injectable({ providedIn: 'root' })
export class CuentaService {
  private readonly api = inject(Api);
  readonly eliminacion = signal<EliminacionApi | null>(null);
  readonly terminos = signal<TerminosApi | null>(null);

  cargar(): void {
    this.api.estadoEliminacion().pipe(catchError(() => of(null))).subscribe((e) => this.eliminacion.set(e));
    this.api.estadoTerminos().pipe(catchError(() => of(null))).subscribe((t) => this.terminos.set(t));
  }

  pedirEliminacion(clave: string): Observable<EliminacionApi> {
    return this.api.pedirEliminacion(clave).pipe(tap((e) => this.eliminacion.set(e)));
  }

  cancelarEliminacion(): Observable<void> {
    return this.api.cancelarEliminacion().pipe(tap(() => this.eliminacion.set({ pending: false, scheduledFor: null })));
  }

  aceptarTerminos(): Observable<TerminosApi> {
    const version = this.terminos()?.currentVersion ?? VERSION_TERMINOS;
    return this.api.aceptarTerminos(version).pipe(tap((t) => this.terminos.set(t)));
  }
}
