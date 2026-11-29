import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdmiradoresApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { AnaliticaService } from '../core/analitica';

export const MAX_MINIATURAS = 6;

export function tituloAdmiradores(n: number): string {
  return n === 1 ? 'A 1 persona le interesas' : `A ${n} personas les interesas`;
}

@Component({
  selector: 'app-admiradores',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="card p-5 text-center overflow-hidden relative bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),var(--color-surface)_70%)]">
      <div class="flex justify-center -space-x-3 mb-4" aria-hidden="true">
        @for (url of vistas(); track $index) {
          <span class="h-14 w-14 rounded-full ring-4 ring-surface overflow-hidden bg-[linear-gradient(135deg,#f5894d,#b84100)] shrink-0">
            @if (url) { <img [src]="url" alt="" class="h-full w-full object-cover blur-[6px] scale-125" /> }
          </span>
        }
        @if (datos().count > maximo) {
          <span class="h-14 w-14 rounded-full ring-4 ring-surface bg-brand text-white font-bold flex items-center justify-center text-sm shrink-0">+{{ datos().count - maximo }}</span>
        }
      </div>
      <h2 class="font-display text-xl font-bold m-0">{{ titulo() }}</h2>
      <p class="text-sm text-muted mt-1 mb-4">Te enviaron una solicitud. Con Premium ves quiénes son y aceptas al toque.</p>
      <a routerLink="/premium" class="btn btn-primary w-full" (click)="analitica.capturar('premium_cta', { desde: 'admiradores' })"><span class="icon icon-fill">workspace_premium</span> Ver quiénes son</a>
      <p class="text-xs text-muted mt-3 mb-0">También puedes encontrarlos en Descubrir: si tú también les envías solicitud, es match.</p>
    </div>
  `,
})
export class Admiradores {
  readonly datos = input.required<AdmiradoresApi>();
  protected readonly analitica = inject(AnaliticaService);
  private readonly api = inject(Api);
  protected readonly maximo = MAX_MINIATURAS;
  protected readonly titulo = computed(() => tituloAdmiradores(this.datos().count));
  protected readonly vistas = signal<(string | null)[]>([]);
  private creadas: string[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.liberar());
    effect(() => {
      const urls = this.datos().teaserUrls.slice(0, MAX_MINIATURAS);
      this.liberar();
      this.vistas.set(urls.map(() => null));
      urls.forEach((url, i) =>
        this.api.miniatura(url).subscribe({
          next: (blob) => {
            const local = URL.createObjectURL(blob);
            this.creadas.push(local);
            this.vistas.update((v) => v.map((x, j) => (j === i ? local : x)));
          },
          error: () => undefined,
        }),
      );
    });
  }

  private liberar(): void {
    this.creadas.forEach((u) => URL.revokeObjectURL(u));
    this.creadas = [];
  }
}
