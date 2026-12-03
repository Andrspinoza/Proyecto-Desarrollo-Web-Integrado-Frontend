import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ObjetivoReaccion, ReaccionApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { Avisos } from '../core/avisos.service';
import { REACCIONES, agruparReacciones } from '../core/chat-extras';
import { mensajeDeError } from '../core/errores';

@Component({
  selector: 'app-reacciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-1 mt-1">
      @for (g of grupos(); track g.clave) {
        <button type="button" class="chip !min-h-7 !px-2 cursor-pointer" [class.chip-on]="miReaccion() === g.clave" (click)="reaccionar(g.clave)">{{ g.simbolo }} {{ g.cantidad }}</button>
      }
      <button type="button" class="border-0 bg-transparent cursor-pointer text-muted p-0.5" aria-label="Reaccionar" title="Reaccionar" (click)="abierto.set(!abierto())"><span class="icon !text-[18px]">add_reaction</span></button>
      @if (abierto()) {
        <span class="flex gap-1 bg-surface border border-line rounded-full px-2 py-1 shadow-md">
          @for (r of opciones; track r.clave) {
            <button type="button" class="border-0 bg-transparent cursor-pointer text-lg p-0.5" [attr.aria-label]="r.clave" (click)="reaccionar(r.clave)">{{ r.simbolo }}</button>
          }
        </span>
      }
    </div>
  `,
})
export class Reacciones {
  readonly objetivo = input.required<ObjetivoReaccion>();
  readonly idObjetivo = input.required<number>();
  readonly lista = input<ReaccionApi[]>([]);
  readonly yo = input.required<number>();
  readonly cambio = output<ReaccionApi>();

  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  protected readonly opciones = REACCIONES;
  protected readonly abierto = signal(false);
  protected readonly grupos = computed(() => agruparReacciones(this.lista()));
  protected readonly miReaccion = computed(() => this.lista().find((r) => r.reactorId === this.yo())?.emoji ?? null);

  protected reaccionar(clave: string): void {
    this.abierto.set(false);
    const quitar = this.miReaccion() === clave;
    this.api.reaccionar(this.objetivo(), this.idObjetivo(), clave).subscribe({
      next: () => this.cambio.emit({ target: this.objetivo(), targetId: this.idObjetivo(), reactorId: this.yo(), emoji: quitar ? null : clave }),
      error: (e: unknown) => this.avisos.error(mensajeDeError(e, 'No pudimos reaccionar.')),
    });
  }
}
