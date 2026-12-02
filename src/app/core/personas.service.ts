import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, tap } from 'rxjs';
import { Api } from './api.service';
import { EstudianteApi } from './api.models';

const VIGENCIA_MS = 30_000;

@Injectable({ providedIn: 'root' })
export class PersonasService {
  private readonly api = inject(Api);
  private readonly cache = signal<ReadonlyMap<number, EstudianteApi>>(new Map());
  private readonly cargadoEn = new Map<number, number>();

  readonly personas = this.cache.asReadonly();

  de(id: number): EstudianteApi | undefined {
    return this.cache().get(id);
  }

  cargar(ids: number[]): Observable<void> {
    const unicos = [...new Set(ids)];
    const ahora = Date.now();
    const viejos = unicos.filter((id) => this.cache().has(id) && ahora - (this.cargadoEn.get(id) ?? 0) > VIGENCIA_MS);
    if (viejos.length > 0) this.traer(viejos).subscribe();
    const faltan = unicos.filter((id) => !this.cache().has(id));
    if (faltan.length === 0) return of(undefined);
    return this.traer(faltan);
  }

  private traer(ids: number[]): Observable<void> {
    for (const id of ids) this.cargadoEn.set(id, Date.now());
    return forkJoin(ids.map((id) => this.api.estudiante(id).pipe(catchError(() => of(null))))).pipe(
      tap((lista) => {
        const siguiente = new Map(this.cache());
        for (const persona of lista) if (persona !== null) siguiente.set(persona.id, persona);
        this.cache.set(siguiente);
      }),
      map(() => undefined),
    );
  }

  guardar(persona: EstudianteApi): void {
    const siguiente = new Map(this.cache());
    siguiente.set(persona.id, persona);
    this.cache.set(siguiente);
    this.cargadoEn.set(persona.id, Date.now());
  }

  nombre(id: number): string {
    const persona = this.cache().get(id);
    return persona ? `${persona.firstName} ${persona.lastName}`.trim() : 'Estudiante';
  }
}
