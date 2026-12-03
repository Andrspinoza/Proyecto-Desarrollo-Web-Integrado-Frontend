import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JuegoApi, TipoJuego } from '../core/api.models';
import { Api } from '../core/api.service';
import { AnaliticaService } from '../core/analitica';
import { AuthService } from '../core/auth.service';
import { Avisos } from '../core/avisos.service';
import { mensajeDeError } from '../core/errores';
import {
  ICONOS_JUEGO, NOMBRES_JUEGO, SIMBOLOS_PIEZA, TIPOS_JUEGO, celdasMichi, destinosDesde, filasCuatro, formatoCuenta, historial,
  indicesDeTablero, nombreCasilla, pendientesDeMi, piezasAjedrez, segundosRestantes, textoCima, textoEstado,
} from '../core/juegos';
import { TiempoReal } from '../core/tiempo-real.service';
import { Modal } from './modal';
import { SaltoCima } from './salto-cima';

@Component({
  selector: 'app-juegos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Modal, SaltoCima, DatePipe],
  template: `
    <button type="button" class="btn btn-ghost !min-h-10 relative" aria-label="Juegos" title="Jugar o ver el historial de partidas" (click)="panel.set(true)">
      <span class="icon !text-[20px]">sports_esports</span><span class="hidden sm:inline">Juegos</span>
      @if (pendientes() > 0) { <span class="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] flex items-center justify-center">{{ pendientes() }}</span> }
    </button>

    @if (panel()) {
      <app-modal [titulo]="'Juegos con ' + nombre()" (cerrar)="panel.set(false)">
        <p class="m-0 mb-2 font-bold">Nueva partida</p>
        <div class="grid grid-cols-2 gap-2 mb-4">
          @for (t of tipos; track t) {
            <button type="button" class="flex items-center gap-2 p-3 rounded-xl border border-line bg-surface text-left cursor-pointer hover:bg-subtle" [disabled]="ocupado()" (click)="iniciar(t)" [title]="'Invitar a ' + nombre() + ' a ' + nombreDe(t)">
              <span class="icon text-brand">{{ icono(t) }}</span><span class="font-bold text-sm">{{ nombreDe(t) }}</span>
            </button>
          }
        </div>
        <p class="m-0 mb-2 font-bold">Historial</p>
        <div class="flex flex-wrap gap-1 mb-2">
          <button type="button" class="chip cursor-pointer !min-h-8" [class.chip-on]="filtro() === null" (click)="filtro.set(null)">Todos</button>
          @for (t of tipos; track t) { <button type="button" class="chip cursor-pointer !min-h-8" [class.chip-on]="filtro() === t" (click)="filtro.set(t)">{{ nombreDe(t) }}</button> }
        </div>
        @if (historialFiltrado().length === 0) { <p class="text-sm text-muted m-0">Aún no hay partidas.</p> }
        <ul class="list-none p-0 m-0 divide-y divide-line max-h-64 overflow-y-auto">
          @for (j of historialFiltrado(); track j.id) {
            <li>
              <button type="button" class="w-full flex items-center gap-2 py-2 bg-transparent border-0 text-left cursor-pointer" (click)="abrir(j)">
                <span class="icon text-brand !text-[20px]">{{ icono(j.type) }}</span>
                <span class="flex-1 min-w-0"><span class="block text-sm font-bold">{{ nombreDe(j.type) }}</span><span class="block text-xs text-muted">{{ j.updatedAt | date: 'd MMM, h:mm a' }}</span></span>
                <span class="chip !min-h-7" [class.chip-on]="j.status === 'ACTIVE' && j.turnPlayerId === yo()">{{ estado(j) }}</span>
              </button>
            </li>
          }
        </ul>
        <p class="text-xs text-muted mt-3 mb-0">Siempre por turnos. Si nadie juega en 3 minutos (10 en salto a la cima), pierde quien tenía el turno.</p>
      </app-modal>
    }

    @if (abierto(); as j) {
      <app-modal [titulo]="nombreDe(j.type) + ' con ' + nombre()" (cerrar)="cerrar()">
        <div class="flex flex-col gap-3 items-center">
          <p class="m-0 font-bold">{{ estado(j) }}@if (cuenta(j); as c) { <span class="font-normal text-muted"> · quedan {{ c }}</span> }</p>
          @switch (j.type) {
            @case ('TIC_TAC_TOE') {
              <div class="grid grid-cols-3 gap-2 w-full max-w-[260px]">
                @for (c of michi(); track $index) {
                  <button type="button" class="aspect-square rounded-xl border border-line bg-subtle text-3xl font-extrabold cursor-pointer" [disabled]="!puedeJugar(j, '' + $index)" (click)="jugar(j, '' + $index)" [attr.aria-label]="'Celda ' + ($index + 1)">{{ c === '.' ? '' : c }}</button>
                }
              </div>
            }
            @case ('CONNECT_FOUR') {
              <div class="w-full max-w-[320px]">
                <div class="grid grid-cols-7 gap-1">
                  @for (columna of columnas; track columna) {
                    <button type="button" class="btn btn-ghost !min-h-8 !px-0" [disabled]="!puedeJugar(j, '' + columna)" (click)="jugar(j, '' + columna)" [attr.aria-label]="'Columna ' + (columna + 1)"><span class="icon !text-[18px]">arrow_downward</span></button>
                  }
                </div>
                <div class="grid grid-cols-7 gap-1 p-1 rounded-xl bg-[#2f5fbf]">
                  @for (fila of cuatro(); track $index) {
                    @for (c of fila; track $index) {
                      <span class="aspect-square rounded-full" [class]="c === 'R' ? 'bg-[#e5484d]' : c === 'Y' ? 'bg-[#f5c542]' : 'bg-white'"></span>
                    }
                  }
                </div>
              </div>
            }
            @case ('CHESS') {
              <div class="grid grid-cols-8 w-full max-w-[360px] rounded-lg overflow-hidden border border-line">
                @for (i of orden(j); track i) {
                  <button type="button" class="aspect-square grid place-items-center text-2xl sm:text-3xl border-0 p-0 cursor-pointer" [class]="colorCasilla(i)" [class.ring-2]="origen() === nombreCasilla(i)" [class.ring-inset]="true" [class.ring-brand]="true" (click)="tocarCasilla(j, i)" [attr.aria-label]="nombreCasilla(i)">
                    {{ simbolo(i) }}
                  </button>
                }
              </div>
              <p class="text-xs text-muted m-0">Toca una pieza y luego su destino. El peón que llega al final se corona reina.</p>
            }
            @case ('SUMMIT_JUMP') {
              <p class="m-0 text-sm text-center">{{ cima(j) }}</p>
              @if (j.status === 'ACTIVE' && j.turnPlayerId === yo()) { <app-salto-cima [foto]="foto()" [nombre]="nombre()" (terminado)="jugar(j, '' + $event)" /> }
            }
          }
          @if (j.status === 'ACTIVE') { <button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="rendirse(j)" title="Terminar la partida y dar la victoria"><span class="icon">flag</span> Rendirme</button> }
        </div>
      </app-modal>
    }
  `,
})
export class Juegos implements OnInit {
  readonly otroId = input.required<number>();
  readonly nombre = input('tu conexión');
  readonly foto = input<string | null>(null);
  readonly cambio = output<JuegoApi[]>();

  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(Avisos);
  private readonly analitica = inject(AnaliticaService);
  private readonly tiempoReal = inject(TiempoReal);
  private readonly destruir = inject(DestroyRef);

  protected readonly tipos = TIPOS_JUEGO;
  protected readonly columnas = [0, 1, 2, 3, 4, 5, 6];
  protected readonly lista = signal<JuegoApi[]>([]);
  protected readonly panel = signal(false);
  protected readonly filtro = signal<TipoJuego | null>(null);
  protected readonly abiertoId = signal<number | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly origen = signal<string | null>(null);
  protected readonly ahora = signal(Date.now());
  protected readonly nombreCasilla = nombreCasilla;

  protected readonly pendientes = computed(() => pendientesDeMi(this.lista(), this.yo()));
  protected readonly historialFiltrado = computed(() => historial(this.lista(), this.filtro()));
  protected readonly abierto = computed(() => this.lista().find((j) => j.id === this.abiertoId()) ?? null);
  protected readonly michi = computed(() => celdasMichi(this.abierto()?.state ?? '.........'));
  protected readonly cuatro = computed(() => filasCuatro(this.abierto()?.state ?? '.'.repeat(42)));
  private readonly piezas = computed(() => piezasAjedrez(this.abierto()?.state ?? '8/8/8/8/8/8/8/8'));

  ngOnInit(): void {
    this.api.juegosCon(this.otroId()).subscribe({ next: (l) => this.publicar(l), error: () => this.publicar([]) });
    this.tiempoReal.juegos.pipe(takeUntilDestroyed(this.destruir)).subscribe((j) => {
      if (!this.esDeEstaPareja(j)) return;
      this.publicar([j, ...this.lista().filter((x) => x.id !== j.id)]);
    });
    const reloj = setInterval(() => this.ahora.set(Date.now()), 1000);
    this.destruir.onDestroy(() => clearInterval(reloj));
  }

  abrir(j: JuegoApi): void {
    this.origen.set(null);
    this.panel.set(false);
    this.abiertoId.set(j.id);
  }

  protected yo(): number {
    return this.auth.yo()?.id ?? 0;
  }

  protected nombreDe(tipo: TipoJuego): string {
    return NOMBRES_JUEGO[tipo];
  }

  protected icono(tipo: TipoJuego): string {
    return ICONOS_JUEGO[tipo];
  }

  protected estado(j: JuegoApi): string {
    return textoEstado(j, this.yo(), this.nombre());
  }

  protected cima(j: JuegoApi): string {
    return textoCima(j, this.yo(), this.nombre());
  }

  protected cuenta(j: JuegoApi): string | null {
    if (j.status !== 'ACTIVE') return null;
    const s = segundosRestantes(j.turnDeadline, this.ahora());
    return s === null ? null : formatoCuenta(s);
  }

  protected cerrar(): void {
    this.abiertoId.set(null);
  }

  protected puedeJugar(j: JuegoApi, jugada: string): boolean {
    return !this.ocupado() && j.status === 'ACTIVE' && j.legalMoves.includes(jugada);
  }

  protected orden(j: JuegoApi): number[] {
    return indicesDeTablero(j.playerOneId === this.yo());
  }

  protected simbolo(i: number): string {
    return SIMBOLOS_PIEZA[this.piezas()[i]] ?? '';
  }

  protected colorCasilla(i: number): string {
    const oscura = (i % 8 + Math.floor(i / 8)) % 2 === 1;
    return oscura ? 'bg-[#b58863] text-black' : 'bg-[#f0d9b5] text-black';
  }

  protected tocarCasilla(j: JuegoApi, i: number): void {
    if (j.status !== 'ACTIVE' || j.turnPlayerId !== this.yo()) return;
    const casilla = nombreCasilla(i);
    const origen = this.origen();
    if (origen !== null && destinosDesde(j.legalMoves, origen).includes(casilla)) {
      this.origen.set(null);
      this.jugar(j, origen + casilla);
      return;
    }
    this.origen.set(destinosDesde(j.legalMoves, casilla).length > 0 ? casilla : null);
  }

  protected iniciar(tipo: TipoJuego): void {
    this.ocupado.set(true);
    this.api.iniciarJuego(this.otroId(), tipo).subscribe({
      next: (j) => {
        this.ocupado.set(false);
        this.analitica.capturar('juego_iniciado', { tipo });
        this.publicar([j, ...this.lista().filter((x) => x.id !== j.id)]);
        this.abrir(j);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos empezar el juego.'));
      },
    });
  }

  protected jugar(j: JuegoApi, jugada: string): void {
    this.ocupado.set(true);
    this.api.jugar(j.id, jugada).subscribe({
      next: (n) => {
        this.ocupado.set(false);
        this.reemplazar(n);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos registrar la jugada.'));
      },
    });
  }

  protected rendirse(j: JuegoApi): void {
    this.ocupado.set(true);
    this.api.rendirse(j.id).subscribe({
      next: (n) => {
        this.ocupado.set(false);
        this.reemplazar(n);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private reemplazar(n: JuegoApi): void {
    this.publicar([n, ...this.lista().filter((x) => x.id !== n.id)]);
    if (n.status !== 'ACTIVE') {
      this.analitica.capturar('juego_terminado', { tipo: n.type, resultado: n.status === 'DRAW' ? 'empate' : n.winnerId === this.yo() ? 'victoria' : 'derrota' });
    }
  }

  private publicar(lista: JuegoApi[]): void {
    this.lista.set(lista);
    this.cambio.emit(lista);
  }

  private esDeEstaPareja(j: JuegoApi): boolean {
    const par = [j.playerOneId, j.playerTwoId];
    return par.includes(this.yo()) && par.includes(this.otroId());
  }
}
