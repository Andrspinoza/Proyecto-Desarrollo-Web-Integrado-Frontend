import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Genero, MomentoApi, MomentoVisitantesApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Avisos } from '../core/avisos.service';
import { mensajeDeError } from '../core/errores';
import { MAX_TEXTO_MOMENTO, Momentos, horasRestantes, reducirImagen } from '../core/momentos';
import { tipoPermitido } from './foto-selector';
import { Avatar } from './avatar';
import { Modal } from './modal';

@Component({
  selector: 'app-historia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Modal, DatePipe],
  template: `
    <span class="relative inline-flex shrink-0">
      @if (estado() === 'ninguna') {
        <app-avatar [foto]="foto()" [genero]="genero()" [nombre]="nombre()" [tam]="tam()" />
      } @else {
        <button type="button" class="p-[3px] rounded-full border-0 cursor-pointer" [class]="estado() === 'nueva' ? 'bg-[linear-gradient(135deg,#f5894d,#b84100)]' : 'bg-line'" [attr.aria-label]="'Ver momentos de ' + nombre()" (click)="abrir()">
          <span class="block rounded-full ring-[3px] ring-surface bg-surface"><app-avatar [foto]="foto()" [genero]="genero()" [nombre]="nombre()" [tam]="tam()" /></span>
        </button>
      }
      @if (esMio()) {
        <button type="button" class="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-brand text-white border-2 border-surface grid place-items-center cursor-pointer p-0" aria-label="Agregar un momento" (click)="componiendo.set(true)">
          <span class="icon !text-[20px]">add</span>
        </button>
      }
    </span>

    @if (viendo(); as m) {
      <app-modal [titulo]="'Momento de ' + m.authorName" (cerrar)="cerrar()">
        <div class="flex flex-col gap-3">
          <div class="rounded-2xl overflow-hidden bg-subtle min-h-48 flex items-center justify-center">
            @if (m.photoUrl) {
              @if (imagen()) { <img [src]="imagen()" [alt]="'Momento de ' + m.authorName" class="w-full max-h-[60dvh] object-contain" /> }
              @else { <span class="text-muted p-8">Cargando…</span> }
            } @else {
              <p class="m-0 p-8 text-center font-display text-2xl font-bold leading-snug break-words">{{ m.text }}</p>
            }
          </div>
          @if (m.photoUrl && m.text) { <p class="m-0 break-words">{{ m.text }}</p> }
          <p class="m-0 text-xs text-muted">{{ m.createdAt | date: 'd MMM, h:mm a' }} · se va en {{ horas(m) }} h</p>
          <div class="flex items-center justify-between gap-2">
            <button type="button" class="btn btn-ghost !min-h-10" [disabled]="indice() === 0" (click)="mover(-1)" aria-label="Anterior"><span class="icon">chevron_left</span></button>
            <span class="text-sm text-muted">{{ indice() + 1 }} de {{ propios().length }}</span>
            <button type="button" class="btn btn-ghost !min-h-10" [disabled]="indice() >= propios().length - 1" (click)="mover(1)" aria-label="Siguiente"><span class="icon">chevron_right</span></button>
          </div>
          @if (m.mine) {
            <div class="flex gap-2">
              <button type="button" class="btn btn-ghost flex-1" (click)="verVisitas(m)"><span class="icon">visibility</span> Quién lo vio</button>
              <button type="button" class="btn btn-ghost" (click)="borrar(m)"><span class="icon">delete</span> Borrar</button>
            </div>
            @if (visitas(); as v) {
              <p class="m-0 text-sm text-muted">{{ v.people === 0 ? 'Todavía nadie lo vio' : v.people + (v.people === 1 ? ' persona lo vio' : ' personas lo vieron') + ', ' + v.total + ' en total' }}</p>
              <ul class="list-none p-0 m-0 divide-y divide-line">
                @for (x of v.viewers; track x.studentId) {
                  <li class="flex items-center gap-3 py-2">
                    <app-avatar [foto]="x.photoUrl" [genero]="null" [nombre]="x.name" [tam]="36" />
                    <span class="flex-1 min-w-0 font-bold truncate">{{ x.name }}</span>
                    <span class="chip">{{ x.times }} {{ x.times === 1 ? 'vez' : 'veces' }}</span>
                  </li>
                }
              </ul>
            }
          }
        </div>
      </app-modal>
    }

    @if (componiendo()) {
      <app-modal titulo="Nuevo momento" (cerrar)="componiendo.set(false)">
        <div class="flex flex-col gap-3">
          <textarea class="field" rows="3" [maxLength]="maxTexto" placeholder="¿Qué está pasando?" [value]="texto()" (input)="texto.set($any($event.target).value)" aria-label="Texto del momento"></textarea>
          <p class="m-0 text-xs text-muted text-right">{{ texto().length }}/{{ maxTexto }}</p>
          @if (vistaFoto()) { <img [src]="vistaFoto()" alt="Vista previa" class="w-full max-h-64 object-contain rounded-xl bg-subtle" /> }
          <label class="btn btn-ghost cursor-pointer">
            <span class="icon">photo_camera</span> {{ vistaFoto() ? 'Cambiar foto' : 'Agregar foto' }}
            <input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp" (change)="elegirFoto($event)" />
          </label>
          @if (error()) { <p class="error-text m-0">{{ error() }}</p> }
          <p class="m-0 text-xs text-muted">Dura 24 horas. Lo ven tus conexiones primero y tú ves quién lo vio.</p>
          <button type="button" class="btn btn-primary" [disabled]="publicando() || (!texto().trim() && !fotoMomento())" (click)="publicar()">Publicar</button>
        </div>
      </app-modal>
    }
  `,
})
export class Historia {
  readonly autorId = input.required<number>();
  readonly foto = input<string | null>(null);
  readonly genero = input<Genero | null>(null);
  readonly nombre = input('estudiante');
  readonly tam = input(48);

  private readonly momentos = inject(Momentos);
  private readonly auth = inject(AuthService);
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);

  protected readonly maxTexto = MAX_TEXTO_MOMENTO;
  protected readonly propios = computed(() => this.momentos.de(this.autorId()));
  protected readonly estado = computed(() => (this.momentos.activos() ? this.momentos.estado(this.autorId()) : 'ninguna'));
  protected readonly esMio = computed(() => this.momentos.activos() && this.auth.yo()?.id === this.autorId());
  protected readonly indice = signal(0);
  protected readonly abierto = signal(false);
  protected readonly viendo = computed<MomentoApi | null>(() => (this.abierto() ? (this.propios()[this.indice()] ?? null) : null));
  protected readonly imagen = signal<string | null>(null);
  protected readonly visitas = signal<MomentoVisitantesApi | null>(null);
  protected readonly componiendo = signal(false);
  protected readonly texto = signal('');
  protected readonly fotoMomento = signal<Blob | null>(null);
  protected readonly vistaFoto = signal<string | null>(null);
  protected readonly error = signal('');
  protected readonly publicando = signal(false);

  constructor() {
    effect(() => {
      const m = this.viendo();
      this.imagen.set(null);
      this.visitas.set(null);
      if (!m) return;
      this.momentos.ver(m).subscribe();
      if (m.photoUrl) {
        this.api.miniatura(m.photoUrl).subscribe({
          next: (b) => this.imagen.set(URL.createObjectURL(b)),
          error: () => this.avisos.error('No pudimos cargar la foto.'),
        });
      }
    });
  }

  protected horas(m: MomentoApi): number {
    return horasRestantes(m.expiresAt, Date.now());
  }

  protected abrir(): void {
    const lista = this.propios();
    const primero = lista.findIndex((m) => !m.seenByMe);
    this.indice.set(primero < 0 ? 0 : primero);
    this.abierto.set(true);
  }

  protected cerrar(): void {
    this.abierto.set(false);
  }

  protected mover(paso: number): void {
    this.indice.update((i) => Math.min(Math.max(i + paso, 0), this.propios().length - 1));
  }

  protected verVisitas(m: MomentoApi): void {
    this.api.visitantesDeMomento(m.id).subscribe({
      next: (v) => this.visitas.set(v),
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected borrar(m: MomentoApi): void {
    this.momentos.borrar(m.id).subscribe({
      next: () => {
        this.avisos.ok('Momento borrado.');
        this.indice.set(0);
        if (this.propios().length === 0) this.abierto.set(false);
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected async elegirFoto(evento: Event): Promise<void> {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    campo.value = '';
    if (!archivo) return;
    this.error.set('');
    if (!tipoPermitido(archivo.type)) {
      this.error.set('Elige una imagen JPG, PNG o WebP.');
      return;
    }
    try {
      const blob = await reducirImagen(archivo);
      this.fotoMomento.set(blob);
      this.vistaFoto.set(URL.createObjectURL(blob));
    } catch {
      this.error.set('No pudimos leer esa imagen. Prueba con otra.');
    }
  }

  protected publicar(): void {
    this.publicando.set(true);
    this.momentos.publicar(this.texto(), this.fotoMomento()).subscribe({
      next: () => {
        this.publicando.set(false);
        this.componiendo.set(false);
        this.texto.set('');
        this.fotoMomento.set(null);
        this.vistaFoto.set(null);
        this.avisos.ok('Momento publicado por 24 horas.');
      },
      error: (e: unknown) => {
        this.publicando.set(false);
        this.error.set(mensajeDeError(e));
      },
    });
  }
}
