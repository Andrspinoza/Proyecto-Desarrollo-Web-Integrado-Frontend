import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api.service';
import { mensajeDeError } from '../../core/errores';
import { Logo } from '../../ui/logo';
import { Pie } from '../../ui/pie';

export const MAXIMO_SUGERENCIA = 1000;

@Component({
  selector: 'app-sugerencias',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, Pie],
  template: `
    <div class="min-h-dvh bg-canvas px-4 py-6">
      <div class="max-w-xl mx-auto">
        <a routerLink="/" class="flex items-center gap-2 no-underline text-brand font-display font-bold text-xl mb-6"><app-logo class="h-8 w-8" /> ¿Qué sale?</a>
        @if (enviada()) {
          <div class="card p-8 text-center">
            <span class="icon icon-fill text-brand !text-[44px]">favorite</span>
            <p class="font-display text-2xl font-bold mt-2 mb-1">¡Gracias por tu sugerencia!</p>
            <p class="text-muted m-0">La leeremos con calma. Así hacemos ¿Qué sale? entre todos.</p>
            <div class="flex gap-2 justify-center mt-5">
              <button type="button" class="btn btn-ghost" (click)="otra()">Enviar otra</button>
              <a routerLink="/" class="btn btn-primary">Volver</a>
            </div>
          </div>
        } @else {
          <form class="card p-5" (submit)="enviar($event)">
            <h1 class="font-display font-extrabold text-2xl m-0 flex items-center gap-2"><span class="icon text-brand">lightbulb</span> Sugerencias</h1>
            <label for="sugerencia" class="block mt-3 mb-2 font-bold">¿Qué te gustaría que mejoremos o agreguemos a ¿Qué sale??</label>
            <textarea id="sugerencia" class="field !min-h-36 py-3" [attr.maxlength]="maximo" placeholder="Cuéntanos tu idea…" [value]="texto()" (input)="texto.set($any($event.target).value)"></textarea>
            <p class="text-xs text-muted text-right mt-1 mb-3">{{ texto().length }}/{{ maximo }}</p>
            @if (error()) { <p class="error-text mt-0 mb-3">{{ error() }}</p> }
            <button type="submit" class="btn btn-primary w-full !min-h-12" [disabled]="enviando() || texto().trim().length < 5">{{ enviando() ? 'Enviando…' : 'Enviar' }}</button>
          </form>
        }
        <app-pie />
      </div>
    </div>
  `,
})
export class Sugerencias {
  private readonly api = inject(Api);
  protected readonly maximo = MAXIMO_SUGERENCIA;
  protected readonly texto = signal('');
  protected readonly enviando = signal(false);
  protected readonly enviada = signal(false);
  protected readonly error = signal('');

  protected enviar(evento: Event): void {
    evento.preventDefault();
    const texto = this.texto().trim();
    if (texto.length < 5) return this.error.set('Escribe un poco más.');
    this.error.set('');
    this.enviando.set(true);
    this.api.enviarSugerencia(texto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.enviada.set(true);
        this.texto.set('');
      },
      error: (e: unknown) => {
        this.enviando.set(false);
        this.error.set(mensajeDeError(e, 'No pudimos enviar tu sugerencia. Intenta de nuevo.'));
      },
    });
  }

  protected otra(): void {
    this.enviada.set(false);
  }
}
