import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';

export function siguienteIndice(actual: number, total: number, paso: 1 | -1): number {
  if (total <= 0) return 0;
  return Math.min(total - 1, Math.max(0, actual + paso));
}

@Component({
  selector: 'app-carrusel-fotos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (fotos().length > 0) {
      <div class="relative w-full aspect-[4/5] max-h-[70dvh] bg-black overflow-hidden select-none touch-pan-y" role="region" aria-roledescription="carrusel" [attr.aria-label]="'Fotos de ' + nombre()"
           (pointerdown)="inicio($event)" (pointerup)="fin($event)">
        <img [src]="fotos()[indice()]" [alt]="'Foto ' + (indice() + 1) + ' de ' + nombre()" class="absolute inset-0 w-full h-full" [class.object-contain]="ajustar()" [class.object-cover]="!ajustar()" draggable="false" />
        @if (fotos().length > 1) {
          <div class="absolute top-2 inset-x-2 flex gap-1" aria-hidden="true">
            @for (f of fotos(); track $index) { <span class="h-1 flex-1 rounded-full" [class.bg-white]="$index === indice()" [class.bg-white/40]="$index !== indice()"></span> }
          </div>
          <button type="button" class="absolute inset-y-0 left-0 w-1/3 bg-transparent border-0 cursor-pointer" aria-label="Foto anterior" title="Foto anterior" (click)="clic(-1)"></button>
          <button type="button" class="absolute inset-y-0 right-0 w-1/3 bg-transparent border-0 cursor-pointer" aria-label="Foto siguiente" title="Foto siguiente" (click)="clic(1)"></button>
          @if (indice() > 0) { <span class="hidden sm:grid absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/40 text-white place-items-center pointer-events-none"><span class="icon">chevron_left</span></span> }
          @if (indice() < fotos().length - 1) { <span class="hidden sm:grid absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/40 text-white place-items-center pointer-events-none"><span class="icon">chevron_right</span></span> }
        }
      </div>
    }
  `,
})
export class CarruselFotos {
  readonly fotos = input<string[]>([]);
  readonly nombre = input('');
  readonly ajustar = input(false);
  protected readonly indice = signal(0);
  private x0: number | null = null;
  private deslizo = false;
  protected readonly total = computed(() => this.fotos().length);

  constructor() {
    effect(() => {
      if (this.indice() >= this.total()) this.indice.set(0);
    });
  }

  protected mover(paso: 1 | -1): void {
    this.indice.update((i) => siguienteIndice(i, this.total(), paso));
  }

  protected clic(paso: 1 | -1): void {
    if (this.deslizo) {
      this.deslizo = false;
      return;
    }
    this.mover(paso);
  }

  protected inicio(evento: PointerEvent): void {
    this.deslizo = false;
    this.x0 = evento.clientX;
  }

  protected fin(evento: PointerEvent): void {
    if (this.x0 === null) return;
    const dx = evento.clientX - this.x0;
    this.x0 = null;
    if (Math.abs(dx) > 50) {
      this.deslizo = true;
      this.mover(dx < 0 ? 1 : -1);
    }
  }
}
