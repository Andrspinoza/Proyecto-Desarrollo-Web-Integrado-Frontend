import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { Api } from '../core/api.service';
import { mensajeDeError } from '../core/errores';

export function mensajeDeCodigo(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return mensajeDeError(error);
  const texto = (error.error as { message?: string } | null)?.message ?? '';
  const espera = /Wait (\d+) seconds/.exec(texto)?.[1];
  if (error.status === 409 && espera) return `Espera ${espera} segundos para pedir otro código.`;
  if (error.status === 409 && texto.includes('already verified')) return 'Tu correo ya está verificado. Inicia sesión.';
  if (error.status === 409 && texto.includes('Too many')) return 'Fallaste 5 veces. Pide un código nuevo.';
  if (error.status === 409 && texto.includes('expired')) return 'El código venció. Pide uno nuevo.';
  if (error.status === 409) {
    const quedan = /(\d+) attempts left/.exec(texto)?.[1];
    return quedan && quedan !== '0' ? `Código incorrecto. Te quedan ${quedan} intentos.` : 'Código incorrecto. Pide uno nuevo.';
  }
  if (error.status === 400) return 'El código tiene 6 números.';
  return mensajeDeError(error);
}

export function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 6);
}

@Component({
  selector: 'app-codigo-verificacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="space-y-3" (submit)="confirmar($event)" novalidate>
      <label class="label text-center" for="codigo">Código de 6 números</label>
      <input
        id="codigo"
        class="field text-center font-mono !text-3xl tracking-[0.5em] !min-h-14"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="6"
        placeholder="······"
        [value]="codigo()"
        (input)="escribir($any($event.target))"
      />
      @if (error()) { <p class="error-text m-0 flex items-start gap-1.5"><span class="icon !text-[18px]">error</span>{{ error() }}</p> }
      @if (aviso()) { <p class="text-sm text-ok font-semibold m-0">{{ aviso() }}</p> }
      <button type="submit" class="btn btn-primary w-full !min-h-12" [disabled]="cargando() || codigo().length !== 6">
        {{ cargando() ? 'Verificando…' : 'Verificar' }}
      </button>
      <button type="button" class="btn btn-ghost w-full" [disabled]="cargando()" (click)="reenviar()">Enviarme otro código</button>
    </form>
  `,
})
export class CodigoVerificacion {
  private readonly api = inject(Api);
  readonly correo = input.required<string>();
  readonly clave = input.required<string>();
  readonly verificado = output<void>();

  protected readonly codigo = signal('');
  protected readonly cargando = signal(false);
  protected readonly error = signal('');
  protected readonly aviso = signal('');

  protected escribir(campo: HTMLInputElement): void {
    const limpio = soloDigitos(campo.value);
    campo.value = limpio;
    this.codigo.set(limpio);
    this.error.set('');
  }

  protected confirmar(evento: Event): void {
    evento.preventDefault();
    if (this.codigo().length !== 6) return;
    this.cargando.set(true);
    this.aviso.set('');
    this.api.confirmarCorreo(this.correo().trim(), this.codigo()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.verificado.emit();
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeCodigo(e));
      },
    });
  }

  protected reenviar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.reenviarVerificacion(this.correo().trim(), this.clave()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.codigo.set('');
        this.aviso.set('Te enviamos un código nuevo. Usa el último que te llegue.');
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeCodigo(e));
      },
    });
  }
}
