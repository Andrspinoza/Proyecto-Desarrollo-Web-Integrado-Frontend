import { ChangeDetectionStrategy, Component, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { AnaliticaService } from '../core/analitica';
import { AuthService } from '../core/auth.service';
import { Funciones } from '../core/funciones.service';
import { PasoTour, TipoTour, claveTour, pasosDe, tipoDeTour } from '../core/tour';

@Injectable({ providedIn: 'root' })
export class PedirTour {
  readonly pedidos = signal(0);

  pedir(): void {
    this.pedidos.update((n) => n + 1);
  }
}

@Component({
  selector: 'app-tour',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (paso(); as p) {
      <div class="fixed inset-0 z-[96] bg-black/40 flex items-end sm:items-center justify-center p-4 pb-24 sm:pb-4" role="dialog" aria-modal="true" aria-labelledby="titulo-tour">
        <div class="rise card w-full max-w-md p-5 shadow-2xl">
          <div class="flex items-start gap-3">
            <span class="h-12 w-12 shrink-0 rounded-2xl bg-brand-soft grid place-items-center"><span class="icon text-brand !text-[28px]">{{ p.icono }}</span></span>
            <div class="min-w-0">
              <p class="text-xs font-bold text-muted m-0">{{ indice() + 1 }} de {{ pasos().length }}</p>
              <h2 id="titulo-tour" class="font-display text-xl font-bold m-0 mt-0.5">{{ p.titulo }}</h2>
            </div>
          </div>
          <p class="mt-3 mb-4 leading-relaxed">{{ p.texto }}</p>
          <div class="flex gap-1.5 justify-center mb-4" aria-hidden="true">
            @for (x of pasos(); track $index) { <span class="h-1.5 rounded-full transition-all" [class.w-6]="$index === indice()" [class.bg-brand]="$index === indice()" [class.w-1.5]="$index !== indice()" [class.bg-line]="$index !== indice()"></span> }
          </div>
          <div class="flex items-center gap-2">
            <button type="button" class="btn btn-ghost !min-h-10 mr-auto" (click)="saltar()">Saltar tour</button>
            @if (indice() > 0) { <button type="button" class="btn btn-ghost !min-h-10" (click)="ir(indice() - 1)">Atrás</button> }
            @if (indice() < pasos().length - 1) {
              <button type="button" class="btn btn-primary !min-h-10" (click)="ir(indice() + 1)">Siguiente</button>
            } @else {
              <button type="button" class="btn btn-primary !min-h-10" (click)="terminar()">¡Listo!</button>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class Tour {
  private readonly auth = inject(AuthService);
  private readonly funciones = inject(Funciones);
  private readonly router = inject(Router);
  private readonly analitica = inject(AnaliticaService);
  private readonly pedir = inject(PedirTour);
  private readonly tipo = signal<TipoTour>('nuevo');
  private readonly abierto = signal(false);
  protected readonly indice = signal(0);
  protected readonly pasos = computed<PasoTour[]>(() => pasosDe(this.tipo(), (f) => this.funciones.activa(f)));
  protected readonly paso = computed(() => (this.abierto() ? this.pasos()[this.indice()] ?? null : null));

  constructor() {
    effect(() => {
      if (this.pedir.pedidos() === 0) return;
      const yo = untracked(() => this.auth.yo());
      untracked(() => this.empezar(tipoDeTour(yo?.createdAt)));
    });
    effect(() => {
      const yo = this.auth.yo();
      if (!yo || this.abierto() || this.visto(yo.id)) return;
      untracked(() => this.empezar(tipoDeTour(yo.createdAt)));
    });
  }

  empezar(tipo: TipoTour): void {
    this.tipo.set(tipo);
    this.ir(0);
    this.abierto.set(true);
  }

  protected ir(indice: number): void {
    this.indice.set(indice);
    const ruta = this.pasos()[indice]?.ruta;
    if (ruta && this.router.url.split('?')[0] !== ruta) void this.router.navigate([ruta]);
  }

  protected saltar(): void {
    this.analitica.capturar('tour_saltado', { tipo: this.tipo(), paso: this.indice() + 1 });
    this.cerrar();
  }

  protected terminar(): void {
    this.analitica.capturar('tour_completado', { tipo: this.tipo() });
    this.cerrar();
  }

  private cerrar(): void {
    this.abierto.set(false);
    const yo = this.auth.yo();
    if (!yo) return;
    try {
      localStorage.setItem(claveTour(yo.id), new Date().toISOString());
    } catch {
      return;
    }
  }

  private visto(id: number): boolean {
    try {
      return localStorage.getItem(claveTour(id)) !== null;
    } catch {
      return true;
    }
  }
}
