import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ConfesionApi, ConfesionDetalleApi, MotivoConfesion } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { Avisos } from '../../core/avisos.service';
import { MAX_CONFESION, MAX_RESPUESTA, MOTIVOS_CONFESION, confesionValida, textoRespuestas } from '../../core/confesiones';
import { mensajeDeError } from '../../core/errores';
import { Modal } from '../../ui/modal';

@Component({
  selector: 'app-confesiones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Modal],
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="mb-4">
        <h1 class="font-display font-extrabold text-3xl m-0">Confesiones</h1>
        <p class="text-muted mt-1 mb-0">Un muro anónimo de tu universidad. Nadie ve quién escribe, ni siquiera nosotros lo mostramos.</p>
      </div>

      <form class="card p-4 mb-4 flex flex-col gap-2" (submit)="publicar($event)">
        <textarea class="field" rows="3" [maxLength]="maximo" placeholder="Cuenta algo de forma anónima…" aria-label="Tu confesión" [value]="texto()" (input)="texto.set($any($event.target).value)"></textarea>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs text-muted">{{ texto().length }}/{{ maximo }} · sin nombres, enlaces ni teléfonos · hasta 3 por día</span>
          <button type="submit" class="btn btn-primary" [disabled]="ocupado() || !valida()">Publicar</button>
        </div>
        @if (error()) { <p class="error-text m-0">{{ error() }}</p> }
      </form>

      @if (cargando()) { <div class="card p-8 text-center text-muted">Cargando…</div> }
      @else if (lista().length === 0) {
        <div class="card p-8 text-center"><span class="icon text-brand !text-[40px]">forum</span><p class="font-display text-lg font-bold mt-2 mb-1">El muro está vacío</p><p class="text-muted m-0">Sé la primera persona en confesar algo.</p></div>
      } @else {
        <ul class="list-none p-0 m-0 flex flex-col gap-3">
          @for (c of lista(); track c.id) {
            <li class="card p-4 rise">
              <p class="m-0 whitespace-pre-line break-words">{{ c.text }}</p>
              <div class="flex items-center gap-2 mt-3 pt-3 border-t border-line">
                <span class="text-xs text-muted flex-1">{{ c.createdAt | date: 'd MMM, h:mm a' }}{{ c.mine ? ' · tuya' : '' }}</span>
                <button type="button" class="btn btn-ghost !min-h-9" (click)="abrir(c)"><span class="icon !text-[18px]">chat_bubble</span> {{ respuestas(c.replyCount) }}</button>
              </div>
            </li>
          }
        </ul>
      }
    </div>

    @if (abierta(); as d) {
      <app-modal titulo="Confesión" (cerrar)="abierta.set(null)">
        <div class="flex flex-col gap-3">
          <p class="m-0 whitespace-pre-line break-words">{{ d.confession.text }}</p>
          <div class="flex gap-2">
            @if (d.confession.mine) { <button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="retirar(d.confession)"><span class="icon">delete</span> Retirar</button> }
            @else { <button type="button" class="btn btn-ghost" (click)="reportando.set({ tipo: 'confesion', id: d.confession.id })"><span class="icon">flag</span> Reportar</button> }
          </div>
          <ul class="list-none p-0 m-0 divide-y divide-line">
            @for (r of d.replies; track r.id) {
              <li class="py-2">
                <p class="m-0 text-sm font-bold">{{ r.revealedName ? r.revealedName + ' (autor)' : r.mine ? 'Tú' : 'Anónimo' }}</p>
                <p class="m-0 break-words">{{ r.text }}</p>
                @if (!r.mine) { <button type="button" class="border-0 bg-transparent text-xs text-muted cursor-pointer p-0 mt-1" (click)="reportando.set({ tipo: 'respuesta', id: r.id })">Reportar</button> }
              </li>
            }
          </ul>
          <form class="flex flex-col gap-2" (submit)="responder($event, d.confession)">
            <textarea class="field" rows="2" [maxLength]="maxRespuesta" placeholder="Responde de forma anónima" aria-label="Tu respuesta" [value]="respuesta()" (input)="respuesta.set($any($event.target).value)"></textarea>
            @if (d.confession.mine) {
              <label class="flex items-center gap-2 text-sm"><input type="checkbox" [checked]="revelar()" (change)="revelar.set($any($event.target).checked)" /> Mostrar mi nombre en esta respuesta</label>
            }
            <button type="submit" class="btn btn-primary" [disabled]="ocupado() || !respuesta().trim()">Responder</button>
          </form>
        </div>
      </app-modal>
    }

    @if (reportando(); as r) {
      <app-modal titulo="Reportar" (cerrar)="reportando.set(null)">
        <div class="flex flex-col gap-2">
          @for (m of motivos; track m.valor) {
            <button type="button" class="btn btn-ghost !justify-start" [disabled]="ocupado()" (click)="reportar(r, m.valor)">{{ m.texto }}</button>
          }
          <p class="text-xs text-muted m-0">Con dos reportes distintos se oculta hasta que se revise.</p>
        </div>
      </app-modal>
    }
  `,
})
export class Confesiones implements OnInit {
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);

  protected readonly motivos = MOTIVOS_CONFESION;
  protected readonly maximo = MAX_CONFESION;
  protected readonly maxRespuesta = MAX_RESPUESTA;
  protected readonly lista = signal<ConfesionApi[]>([]);
  protected readonly cargando = signal(true);
  protected readonly ocupado = signal(false);
  protected readonly error = signal('');
  protected readonly texto = signal('');
  protected readonly abierta = signal<ConfesionDetalleApi | null>(null);
  protected readonly respuesta = signal('');
  protected readonly revelar = signal(false);
  protected readonly reportando = signal<{ tipo: 'confesion' | 'respuesta'; id: number } | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected valida(): boolean {
    return confesionValida(this.texto());
  }

  protected respuestas(n: number): string {
    return textoRespuestas(n);
  }

  protected publicar(evento: Event): void {
    evento.preventDefault();
    this.error.set('');
    this.ocupado.set(true);
    this.api.publicarConfesion(this.texto().trim()).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.texto.set('');
        this.avisos.ok('Confesión publicada de forma anónima.');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.error.set(mensajeDeError(e, 'No pudimos publicar. Revisa que no tenga enlaces, teléfonos ni insultos.'));
      },
    });
  }

  protected abrir(c: ConfesionApi): void {
    this.revelar.set(false);
    this.respuesta.set('');
    this.api.confesion(c.id).subscribe({
      next: (d) => this.abierta.set(d),
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected responder(evento: Event, c: ConfesionApi): void {
    evento.preventDefault();
    this.ocupado.set(true);
    this.api.responderConfesion(c.id, this.respuesta().trim(), this.revelar()).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.respuesta.set('');
        this.revelar.set(false);
        this.abrir(c);
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos responder. Revisa el texto.'));
      },
    });
  }

  protected retirar(c: ConfesionApi): void {
    this.ocupado.set(true);
    this.api.retirarConfesion(c.id).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.abierta.set(null);
        this.avisos.ok('Confesión retirada.');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected reportar(objetivo: { tipo: 'confesion' | 'respuesta'; id: number }, motivo: MotivoConfesion): void {
    this.ocupado.set(true);
    const llamada = objetivo.tipo === 'confesion' ? this.api.reportarConfesion(objetivo.id, motivo) : this.api.reportarRespuesta(objetivo.id, motivo);
    llamada.subscribe({
      next: () => {
        this.ocupado.set(false);
        this.reportando.set(null);
        this.avisos.ok('Gracias, revisaremos el reporte.');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private cargar(): void {
    this.api.muroConfesiones().subscribe({
      next: (l) => {
        this.lista.set(l);
        this.cargando.set(false);
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }
}
