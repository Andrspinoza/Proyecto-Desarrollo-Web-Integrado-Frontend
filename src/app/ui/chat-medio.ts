import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { MedioChatApi, ReaccionApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { Avisos } from '../core/avisos.service';
import { simboloDeSticker } from '../core/chat-extras';
import { mensajeDeError } from '../core/errores';
import { Modal } from './modal';
import { Reacciones } from './reacciones';

@Component({
  selector: 'app-chat-medio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Modal, Reacciones],
  template: `
    <div class="flex flex-col" [class.items-end]="medio().mine" [class.items-start]="!medio().mine">
      <div class="max-w-[82%]">
        @switch (medio().kind) {
          @case ('STICKER') { <div class="text-6xl leading-none py-1" aria-label="Sticker">{{ simbolo() }}</div> }
          @case ('VOICE') {
            <div class="px-3 py-2 rounded-2xl border border-line" [class.bg-brand]="medio().mine" [class.bg-surface]="!medio().mine">
              @if (audio()) { <audio [src]="audio()" controls class="max-w-full h-9"></audio> }
              @else { <button type="button" class="btn btn-ghost !min-h-9" [disabled]="cargando()" (click)="cargarAudio()"><span class="icon">play_arrow</span> Nota de voz</button> }
            </div>
          }
          @default {
            <div class="px-3 py-2 rounded-2xl border border-line bg-surface">
              @if (medio().seen) { <span class="text-sm text-muted"><span class="icon !text-[18px] align-middle">visibility_off</span> Foto vista</span> }
              @else if (medio().mine) { <span class="text-sm text-muted"><span class="icon !text-[18px] align-middle">photo_camera</span> Foto enviada, aún sin ver</span> }
              @else { <button type="button" class="btn btn-primary !min-h-9" [disabled]="cargando()" (click)="abrirFoto()"><span class="icon">photo_camera</span> Abrir foto (se ve una sola vez)</button> }
            </div>
          }
        }
        <app-reacciones objetivo="MEDIA" [idObjetivo]="medio().id" [lista]="reacciones()" [yo]="yo()" (cambio)="cambio.emit($event)" />
      </div>
    </div>
    @if (foto()) {
      <app-modal titulo="Foto de una sola vista" (cerrar)="cerrarFoto()">
        <img [src]="foto()" alt="Foto de una sola vista" class="w-full max-h-[70dvh] object-contain rounded-xl" />
        <p class="text-xs text-muted mt-3 mb-0">Al cerrar, esta foto desaparece para siempre.</p>
      </app-modal>
    }
  `,
})
export class ChatMedio {
  readonly medio = input.required<MedioChatApi>();
  readonly reacciones = input<ReaccionApi[]>([]);
  readonly yo = input.required<number>();
  readonly cambio = output<ReaccionApi>();
  readonly actualizado = output<MedioChatApi>();

  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  protected readonly audio = signal<string | null>(null);
  protected readonly foto = signal<string | null>(null);
  protected readonly cargando = signal(false);

  protected simbolo(): string {
    return simboloDeSticker(this.medio().stickerCode);
  }

  protected cargarAudio(): void {
    this.cargando.set(true);
    this.api.audioDeChat(this.medio().id).subscribe({
      next: (blob) => {
        this.cargando.set(false);
        this.audio.set(URL.createObjectURL(blob));
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos cargar la nota de voz.'));
      },
    });
  }

  protected abrirFoto(): void {
    this.cargando.set(true);
    this.api.abrirFotoUnaVista(this.medio().id).subscribe({
      next: (blob) => {
        this.cargando.set(false);
        this.foto.set(URL.createObjectURL(blob));
        this.actualizado.emit({ ...this.medio(), seen: true });
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e, 'Esta foto ya no se puede abrir.'));
      },
    });
  }

  protected cerrarFoto(): void {
    const url = this.foto();
    if (url) URL.revokeObjectURL(url);
    this.foto.set(null);
  }
}
