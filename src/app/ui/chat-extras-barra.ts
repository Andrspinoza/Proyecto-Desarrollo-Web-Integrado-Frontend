import { ChangeDetectionStrategy, Component, OnDestroy, inject, input, output, signal } from '@angular/core';
import { MedioChatApi } from '../core/api.models';
import { Api } from '../core/api.service';
import { AnaliticaService } from '../core/analitica';
import { Avisos } from '../core/avisos.service';
import { STICKERS, tipoDeAudioSoportado } from '../core/chat-extras';
import { mensajeDeError } from '../core/errores';
import { reducirImagen } from '../core/momentos';
import { tipoPermitido } from './foto-selector';
import { Modal } from './modal';

@Component({
  selector: 'app-chat-extras-barra',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Modal],
  template: `
    <div class="flex flex-wrap items-center gap-1 px-3 pt-2 bg-surface min-w-0">
      <button type="button" class="btn btn-ghost !min-h-9 !px-2" aria-label="Enviar un sticker" title="Enviar un sticker" (click)="stickers.set(true)"><span class="icon">sentiment_satisfied</span></button>
      @if (grabando()) {
        <button type="button" class="btn btn-primary !min-h-9" aria-label="Detener y enviar la nota de voz" title="Detener y enviar la nota de voz" (click)="detener()"><span class="icon">stop</span> {{ segundos() }} s</button>
      } @else {
        <button type="button" class="btn btn-ghost !min-h-9 !px-2" aria-label="Grabar una nota de voz" title="Grabar una nota de voz" [disabled]="ocupado()" (click)="grabar()"><span class="icon">mic</span></button>
      }
      <label class="btn btn-ghost !min-h-9 !px-2 cursor-pointer" aria-label="Enviar una foto de una sola vista">
        <span class="icon">photo_camera</span>
        <input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp" (change)="elegirFoto($event)" />
      </label>
      <span class="text-xs text-muted ml-1 min-w-0 truncate">La foto se ve una sola vez</span>
    </div>
    @if (stickers()) {
      <app-modal titulo="Elige un sticker" (cerrar)="stickers.set(false)">
        <div class="grid grid-cols-4 gap-2">
          @for (s of catalogo; track s.codigo) {
            <button type="button" class="aspect-square text-4xl rounded-xl border border-line bg-subtle cursor-pointer" [disabled]="ocupado()" (click)="enviarSticker(s.codigo)">{{ s.simbolo }}</button>
          }
        </div>
      </app-modal>
    }
  `,
})
export class ChatExtrasBarra implements OnDestroy {
  readonly otroId = input.required<number>();
  readonly enviado = output<MedioChatApi>();

  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  private readonly analitica = inject(AnaliticaService);
  protected readonly catalogo = STICKERS;
  protected readonly stickers = signal(false);
  protected readonly ocupado = signal(false);
  protected readonly grabando = signal(false);
  protected readonly segundos = signal(0);
  private grabador: MediaRecorder | null = null;
  private flujo: MediaStream | null = null;
  private trozos: Blob[] = [];
  private reloj: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    this.apagar();
  }

  protected enviarSticker(codigo: string): void {
    this.ocupado.set(true);
    this.api.enviarSticker(this.otroId(), codigo).subscribe({
      next: (m) => this.listo(m, 'sticker'),
      error: (e: unknown) => this.fallo(e),
    });
  }

  protected async grabar(): Promise<void> {
    const tipo = tipoDeAudioSoportado((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t));
    if (tipo === null) {
      this.avisos.error('Tu navegador no puede grabar notas de voz.');
      return;
    }
    try {
      this.flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.avisos.error('Necesitamos permiso para usar el micrófono.');
      return;
    }
    this.trozos = [];
    const grabador = new MediaRecorder(this.flujo, { mimeType: tipo });
    grabador.ondataavailable = (e) => this.trozos.push(e.data);
    grabador.onstop = () => this.enviarAudio(new Blob(this.trozos, { type: tipo }));
    this.grabador = grabador;
    this.segundos.set(0);
    this.grabando.set(true);
    grabador.start();
    this.reloj = setInterval(() => {
      this.segundos.update((s) => s + 1);
      if (this.segundos() >= 60) this.detener();
    }, 1000);
  }

  protected detener(): void {
    if (this.grabador && this.grabador.state !== 'inactive') this.grabador.stop();
    this.apagar();
  }

  protected async elegirFoto(evento: Event): Promise<void> {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    campo.value = '';
    if (!archivo) return;
    if (!tipoPermitido(archivo.type)) {
      this.avisos.error('Elige una imagen JPG, PNG o WebP.');
      return;
    }
    this.ocupado.set(true);
    try {
      const blob = await reducirImagen(archivo);
      this.api.enviarFotoUnaVista(this.otroId(), blob).subscribe({
        next: (m) => this.listo(m, 'foto_una_vista'),
        error: (e: unknown) => this.fallo(e),
      });
    } catch {
      this.ocupado.set(false);
      this.avisos.error('No pudimos leer esa imagen.');
    }
  }

  private enviarAudio(blob: Blob): void {
    if (blob.size === 0) return;
    this.ocupado.set(true);
    this.api.enviarNotaDeVoz(this.otroId(), blob).subscribe({
      next: (m) => this.listo(m, 'nota_de_voz'),
      error: (e: unknown) => this.fallo(e),
    });
  }

  private listo(medio: MedioChatApi, tipo: string): void {
    this.ocupado.set(false);
    this.stickers.set(false);
    this.analitica.capturar('chat_extra_enviado', { tipo });
    this.enviado.emit(medio);
  }

  private fallo(e: unknown): void {
    this.ocupado.set(false);
    this.avisos.error(mensajeDeError(e, 'No pudimos enviarlo.'));
  }

  private apagar(): void {
    if (this.reloj) clearInterval(this.reloj);
    this.reloj = null;
    this.flujo?.getTracks().forEach((pista) => pista.stop());
    this.flujo = null;
    this.grabando.set(false);
  }
}
