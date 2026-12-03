import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PistaVisitaApi, VisitantesApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { PersonasService } from '../core/personas.service';
import { Avatar } from './avatar';

export function textoPista(p: PistaVisitaApi): string {
  const quien = p.gender === 'FEMALE' ? 'Una chica' : p.gender === 'MALE' ? 'Un chico' : 'Alguien';
  const donde = p.sameUniversity ? 'de tu universidad' : 'de otra universidad';
  return `${quien} ${donde}, ${p.initial}…`;
}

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
          @if (d.hints?.length) {
            <ul class="list-none p-0 m-0 mt-4 divide-y divide-line">
              @for (p of d.hints; track $index) {
                <li>
                  <a routerLink="/premium" class="flex items-center gap-3 py-2.5 no-underline text-ink" title="Con Campus ves quién fue">
                    <span class="relative h-10 w-10 shrink-0 rounded-full overflow-hidden grid place-items-center" [class]="fondoPista(p)">
                      <span class="icon text-white !text-[26px] blur-[2px]">person</span>
                    </span>
                    <span class="flex-1 min-w-0">
                      <span class="block font-bold truncate">{{ pista(p) }}</span>
                      <span class="block text-xs text-muted">Vio tu perfil el {{ p.lastViewedAt | date: 'd MMM, h:mm a' }}</span>
                    </span>
                    <span class="icon text-brand">lock</span>
                  </a>
                </li>
              }
            </ul>
          }
          <div class="mt-4 p-4 rounded-xl bg-subtle text-center">
            <p class="m-0 mb-3 text-sm">¿Quieres saber quién es? Con Campus ves su nombre, su foto y cuántas veces entró.</p>
            <a routerLink="/premium" class="btn btn-primary">Descubrir quién es</a>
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

  protected pista(p: PistaVisitaApi): string {
    return textoPista(p);
  }

  protected fondoPista(p: PistaVisitaApi): string {
    return p.gender === 'FEMALE' ? 'bg-[linear-gradient(135deg,#f9a8d4,#be185d)]' : p.gender === 'MALE' ? 'bg-[linear-gradient(135deg,#93c5fd,#1d4ed8)]' : 'bg-[linear-gradient(135deg,#f5894d,#b84100)]';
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
