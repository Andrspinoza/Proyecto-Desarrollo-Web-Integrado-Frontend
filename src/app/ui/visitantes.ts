import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VisitantesApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { PersonasService } from '../core/personas.service';
import { Avatar } from './avatar';

export function titularVisitas(personas: number, total: number): string {
  if (personas === 0) return 'Todavía nadie vio tu perfil';
  const gente = personas === 1 ? '1 persona vio' : `${personas} personas vieron`;
  return total > personas ? `${gente} tu perfil, ${total} veces en total` : `${gente} tu perfil`;
}

@Component({
  selector: 'app-visitantes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, Avatar],
  template: `
    <section class="card p-5 sm:p-7">
      <h2 class="font-display text-xl font-bold m-0 flex items-center gap-2"><span class="icon icon-fill text-brand">visibility</span> Quién vio tu perfil</h2>
      @if (datos(); as d) {
        <p class="text-muted mt-2 mb-0">{{ titular(d) }}</p>
        @if (d.locked && d.people > 0) {
          <div class="mt-4 p-4 rounded-xl bg-subtle text-center">
            <p class="m-0 mb-3 text-sm">Con Campus ves quiénes son y cuántas veces entraron.</p>
            <a routerLink="/premium" class="btn btn-primary">Ver Campus</a>
          </div>
        } @else if (d.visitors.length > 0) {
          <ul class="list-none p-0 m-0 mt-4 divide-y divide-line">
            @for (v of d.visitors; track v.studentId) {
              <li>
                <a [routerLink]="['/personas', v.studentId]" class="flex items-center gap-3 py-2.5 no-underline text-ink">
                  <app-avatar [foto]="foto(v.studentId)" [genero]="null" [nombre]="nombre(v.studentId)" [tam]="40" />
                  <span class="flex-1 min-w-0">
                    <span class="block font-bold truncate">{{ nombre(v.studentId) }}</span>
                    <span class="block text-xs text-muted">Última vez {{ v.lastViewedAt | date: 'd MMM, h:mm a' }}</span>
                  </span>
                  <span class="chip">{{ v.times }} {{ v.times === 1 ? 'vez' : 'veces' }}</span>
                </a>
              </li>
            }
          </ul>
        }
      } @else {
        <p class="text-muted mt-2 mb-0">Cargando…</p>
      }
    </section>
  `,
})
export class Visitantes implements OnInit {
  private readonly api = inject(Api);
  private readonly personas = inject(PersonasService);
  protected readonly datos = signal<VisitantesApi | null>(null);

  ngOnInit(): void {
    this.api.visitantes().subscribe({
      next: (d) => {
        this.datos.set(d);
        this.personas.cargar(d.visitors.map((v) => v.studentId)).subscribe();
      },
      error: () => this.datos.set({ people: 0, total: 0, locked: true, visitors: [] }),
    });
  }

  protected titular(d: VisitantesApi): string {
    return titularVisitas(d.people, d.total);
  }

  protected nombre(id: number): string {
    return this.personas.nombre(id);
  }

  protected foto(id: number): string | null {
    return this.personas.de(id)?.photoUrl ?? null;
  }
}
