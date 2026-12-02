import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Api } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Avisos } from '../core/avisos.service';
import { CuentaService } from '../core/cuenta.service';
import { mensajeDeError } from '../core/errores';

export const PALABRA_CONFIRMACION = 'ELIMINAR';

export function fechaEliminacion(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' });
}

@Component({
  selector: 'app-eliminar-cuenta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card p-5 sm:p-7 border-danger/40">
      <h2 class="font-display text-xl font-bold m-0 mb-2 text-danger">Eliminar mi cuenta</h2>
      @if (!pendiente()) {
        <p class="text-sm text-muted m-0 mb-4">Tu cuenta se desactiva al instante: nadie podrá ver tu perfil. Todo se borra en 30 días; si entras antes, puedes cancelar.</p>
        @if (!abierto()) {
          <button type="button" class="btn btn-danger w-full sm:w-auto" (click)="abierto.set(true)"><span class="icon">delete_forever</span> Quiero eliminar mi cuenta</button>
        } @else {
          <label class="label" for="clave-eliminar">Escribe tu contraseña para confirmar</label>
          <input id="clave-eliminar" type="password" class="field" autocomplete="current-password" [value]="clave()" (input)="clave.set($any($event.target).value)" />
          <div class="flex flex-col sm:flex-row gap-2 mt-3">
            <button type="button" class="btn btn-ghost flex-1" (click)="cerrar()">No, me quedo</button>
            <button type="button" class="btn btn-danger flex-1" [disabled]="cargando() || !clave()" (click)="pedir()">{{ cargando() ? 'Un momento…' : 'Desactivar y eliminar en 30 días' }}</button>
          </div>
        }
      } @else {
        <p class="text-sm m-0 mb-4">Tu cuenta está desactivada y se eliminará el <strong>{{ fecha() }}</strong>. Nadie puede ver tu perfil.</p>
        <div class="flex flex-col sm:flex-row gap-2">
          <button type="button" class="btn btn-primary flex-1" [disabled]="cargando()" (click)="cancelar()"><span class="icon">undo</span> Cancelar la eliminación</button>
          @if (!codigoEnviado()) {
            <button type="button" class="btn btn-danger flex-1" [disabled]="cargando()" (click)="enviarCodigo()"><span class="icon">bolt</span> Eliminar ahora</button>
          }
        </div>
        @if (codigoEnviado()) {
          <div class="rounded-xl bg-danger-soft p-4 mt-4 space-y-3">
            <p class="text-sm font-semibold m-0">Esto no se puede deshacer. Te enviamos un código a {{ auth.yo()?.email }}.</p>
            <div>
              <label class="label" for="codigo-eliminar">Código de 6 números</label>
              <input id="codigo-eliminar" class="field tracking-[0.4em] font-bold" inputmode="numeric" maxlength="6" autocomplete="one-time-code" [value]="codigo()" (input)="codigo.set($any($event.target).value.replace(/\\D/g, ''))" />
            </div>
            <div>
              <label class="label" for="palabra-eliminar">Escribe <strong>{{ palabra }}</strong> para confirmar</label>
              <input id="palabra-eliminar" class="field uppercase" autocomplete="off" [value]="confirmacion()" (input)="confirmacion.set($any($event.target).value.toUpperCase())" />
            </div>
            <button type="button" class="btn btn-danger w-full" [disabled]="cargando() || !listoParaBorrar()" (click)="eliminarAhora()">{{ cargando() ? 'Eliminando…' : 'Eliminar mi cuenta para siempre' }}</button>
          </div>
        }
      }
      @if (error()) { <p class="error-text mt-3 mb-0">{{ error() }}</p> }
    </section>
  `,
})
export class EliminarCuenta {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(Api);
  private readonly cuenta = inject(CuentaService);
  private readonly avisos = inject(Avisos);

  protected readonly palabra = PALABRA_CONFIRMACION;
  protected readonly abierto = signal(false);
  protected readonly clave = signal('');
  protected readonly codigo = signal('');
  protected readonly confirmacion = signal('');
  protected readonly codigoEnviado = signal(false);
  protected readonly cargando = signal(false);
  protected readonly error = signal('');
  protected readonly pendiente = computed(() => this.cuenta.eliminacion()?.pending === true);
  protected readonly fecha = computed(() => fechaEliminacion(this.cuenta.eliminacion()?.scheduledFor));
  protected readonly listoParaBorrar = computed(() => this.codigo().length === 6 && this.confirmacion().trim() === PALABRA_CONFIRMACION);

  protected cerrar(): void {
    this.abierto.set(false);
    this.clave.set('');
    this.error.set('');
  }

  protected pedir(): void {
    this.iniciar();
    this.cuenta.pedirEliminacion(this.clave()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.cerrar();
        this.avisos.ok('Tu cuenta quedó desactivada. Puedes cancelar antes de la fecha.');
      },
      error: (e: unknown) => this.fallar(e instanceof HttpErrorResponse && e.status === 403 ? 'La contraseña no es correcta.' : mensajeDeError(e)),
    });
  }

  protected cancelar(): void {
    this.iniciar();
    this.cuenta.cancelarEliminacion().subscribe({
      next: () => {
        this.cargando.set(false);
        this.codigoEnviado.set(false);
        this.avisos.ok('Cancelaste la eliminación. Tu cuenta sigue activa.');
      },
      error: (e: unknown) => this.fallar(mensajeDeError(e)),
    });
  }

  protected enviarCodigo(): void {
    this.iniciar();
    this.api.codigoEliminacion().subscribe({
      next: () => {
        this.cargando.set(false);
        this.codigoEnviado.set(true);
      },
      error: (e: unknown) => this.fallar(mensajeDeError(e)),
    });
  }

  protected eliminarAhora(): void {
    this.iniciar();
    this.api.confirmarEliminacion(this.codigo(), this.confirmacion().trim()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.avisos.ok('Tu cuenta fue eliminada. Gracias por haber sido parte de ¿Qué sale?');
        this.auth.cerrarSesion();
      },
      error: (e: unknown) => this.fallar(e instanceof HttpErrorResponse && e.status === 409 ? 'El código o la palabra no coinciden.' : mensajeDeError(e)),
    });
  }

  private iniciar(): void {
    this.cargando.set(true);
    this.error.set('');
  }

  private fallar(texto: string): void {
    this.cargando.set(false);
    this.error.set(texto);
  }
}
