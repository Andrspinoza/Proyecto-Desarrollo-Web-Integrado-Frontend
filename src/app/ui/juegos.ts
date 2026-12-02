import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JuegoApi, TipoJuego } from '../core/api.models';
import { Api } from '../core/api.service';
import { AnaliticaService } from '../core/analitica';
import { AuthService } from '../core/auth.service';
import { Avisos } from '../core/avisos.service';
import { mensajeDeError } from '../core/errores';
import {
  ICONOS_JUEGO, NOMBRES_JUEGO, SIMBOLOS_PIEZA, TIPOS_JUEGO, celdasMichi, destinosDesde, filasCuatro, indicesDeTablero,
  nombreCasilla, piezasAjedrez, textoCima, textoEstado,
} from '../core/juegos';
import { TiempoReal } from '../core/tiempo-real.service';
import { Modal } from './modal';
import { SaltoCima } from './salto-cima';

@Component({
  selector: 'app-juegos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Modal, SaltoCima],
  template: `
    <div class="px-3 py-2 border-b border-line bg-surface flex items-center gap-2 overflow-x-auto">
      <span class="icon text-brand">sports_esports</span>
      @for (j of recientes(); track j.id) {
        <button type="button" class="chip cursor-pointer whitespace-nowrap" [class.chip-on]="j.status === 'ACTIVE' && j.turnPlayerId === yo()" (click)="abrir(j)">
          {{ nombreDe(j.type) }} · {{ resumen(j) }}
        </button>
      }
      <button type="button" class="chip chip-on cursor-pointer whitespace-nowrap" (click)="eligiendo.set(true)"><span class="icon !text-[18px]">add</span> Jugar</button>
    </div>

    @if (eligiendo()) {
      <app-modal [titulo]="'Jugar con ' + nombre()" (cerrar)="eligiendo.set(false)">
        <ul class="list-none p-0 m-0 grid gap-2">
          @for (t of tipos; track t) {
            <li>
              <button type="button" class="w-full flex items-center gap-3 p-3 rounded-xl border border-line bg-surface text-left cursor-pointer hover:bg-subtle" [disabled]="ocupado()" (click)="iniciar(t)">
                <span class="icon text-brand">{{ icono(t) }}</span>
                <span class="font-bold">{{ nombreDe(t) }}</span>
              </button>
            </li>
          }
        </ul>
        <p class="text-xs text-muted mt-3 mb-0">Siempre por turnos: tú mueves primero y {{ nombre() }} responde cuando pueda.</p>
      </app-modal>
    }

    @if (abierto(); as j) {
      <app-modal [titulo]="nombreDe(j.type) + ' con ' + nombre()" (cerrar)="cerrar()">
        <div class="flex flex-col gap-3 items-center">
          <p class="m-0 font-bold">{{ estado(j) }}</p>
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
          @if (j.status === 'ACTIVE') { <button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="rendirse(j)"><span class="icon">flag</span> Rendirme</button> }
        </div>
      </app-modal>
    }
  `,
})
export class Juegos implements OnInit {
  readonly otroId = input.required<number>();
  readonly nombre = input('tu conexión');
  readonly foto = input<string | null>(null);

  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(Avisos);
  private readonly analitica = inject(AnaliticaService);
  private readonly tiempoReal = inject(TiempoReal);
  private readonly destruir = inject(DestroyRef);

  protected readonly tipos = TIPOS_JUEGO;
  protected readonly columnas = [0, 1, 2, 3, 4, 5, 6];
  protected readonly lista = signal<JuegoApi[]>([]);
  protected readonly eligiendo = signal(false);
  protected readonly abiertoId = signal<number | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly origen = signal<string | null>(null);
  protected readonly nombreCasilla = nombreCasilla;

  protected readonly recientes = computed(() => this.lista().slice(0, 4));
  protected readonly abierto = computed(() => this.lista().find((j) => j.id === this.abiertoId()) ?? null);
  protected readonly michi = computed(() => celdasMichi(this.abierto()?.state ?? '.........'));
  protected readonly cuatro = computed(() => filasCuatro(this.abierto()?.state ?? '.'.repeat(42)));
  private readonly piezas = computed(() => piezasAjedrez(this.abierto()?.state ?? '8/8/8/8/8/8/8/8'));

  ngOnInit(): void {
    this.api.juegosCon(this.otroId()).subscribe({ next: (l) => this.lista.set(l), error: () => this.lista.set([]) });
    this.tiempoReal.juegos.pipe(takeUntilDestroyed(this.destruir)).subscribe((j) => {
      if (!this.esDeEstaPareja(j)) return;
      this.lista.update((l) => [j, ...l.filter((x) => x.id !== j.id)]);
    });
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

  protected resumen(j: JuegoApi): string {
    if (j.status === 'ACTIVE') return j.turnPlayerId === this.yo() ? 'te toca' : 'esperando';
    return j.status === 'DRAW' ? 'empate' : j.winnerId === this.yo() ? 'ganaste' : 'perdiste';
  }

  protected estado(j: JuegoApi): string {
    return textoEstado(j, this.yo(), this.nombre());
  }

  protected cima(j: JuegoApi): string {
    return textoCima(j, this.yo(), this.nombre());
  }

  protected abrir(j: JuegoApi): void {
    this.origen.set(null);
    this.abiertoId.set(j.id);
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
        this.eligiendo.set(false);
        this.analitica.capturar('juego_iniciado', { tipo });
        this.lista.update((l) => [j, ...l.filter((x) => x.id !== j.id)]);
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
    this.lista.update((l) => [n, ...l.filter((x) => x.id !== n.id)]);
    if (n.status !== 'ACTIVE') {
      this.analitica.capturar('juego_terminado', { tipo: n.type, resultado: n.status === 'DRAW' ? 'empate' : n.winnerId === this.yo() ? 'victoria' : 'derrota' });
    }
  }

  private esDeEstaPareja(j: JuegoApi): boolean {
    const par = [j.playerOneId, j.playerTwoId];
    return par.includes(this.yo()) && par.includes(this.otroId());
  }
}
