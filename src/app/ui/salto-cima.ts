import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { Api } from '../core/api.service';
import { ALTO, ALTO_PLATAFORMA, ANCHO, MotorCima, RADIO, RADIO_BURBUJA } from '../core/salto-cima';

@Component({
  selector: 'app-salto-cima',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center gap-3">
      <div class="relative w-full max-w-[360px] rounded-2xl overflow-hidden border border-line bg-[#dff1ff] touch-none select-none">
        <canvas #lienzo [width]="ancho" [height]="alto" class="block w-full h-auto" (pointerdown)="tocar($event, true)" (pointermove)="tocar($event, false)" (pointerup)="soltar()" (pointerleave)="soltar()" aria-label="Salto a la cima"></canvas>
        <span class="absolute top-2 left-3 font-display font-extrabold text-xl text-ink">{{ puntos() }}</span>
        @if (!jugando()) {
          <div class="absolute inset-0 bg-black/45 grid place-items-center p-4 text-center text-white">
            <div>
              @if (termino()) { <p class="font-display text-2xl font-extrabold m-0">Llegaste a {{ puntos() }} puntos</p> }
              @else { <p class="font-display text-2xl font-extrabold m-0">Salto a la cima</p><p class="m-0 mt-1 text-sm">Sube con la foto de {{ nombre() }}. Usa las flechas o toca a los lados.</p> }
              <button type="button" class="btn btn-primary mt-4" (click)="empezar()">{{ termino() ? 'Reintentar' : 'Jugar' }}</button>
              @if (termino()) { <button type="button" class="btn btn-ghost mt-2 !text-white" (click)="enviar()">Quedarme con {{ puntos() }} puntos</button> }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class SaltoCima implements OnDestroy {
  readonly foto = input<string | null>(null);
  readonly nombre = input('tu conexión');
  readonly terminado = output<number>();

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly puntos = signal(0);
  protected readonly jugando = signal(false);
  protected readonly termino = signal(false);

  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private motor = new MotorCima(1);
  private marco = 0;
  private anterior = 0;
  private direccion = 0;
  private teclas = 0;
  private imagen: HTMLImageElement | null = null;
  private readonly alPresionar = (e: KeyboardEvent) => this.teclado(e, true);
  private readonly alSoltar = (e: KeyboardEvent) => this.teclado(e, false);

  private readonly api = inject(Api);

  constructor() {
    effect(() => this.cargarImagen(this.foto()));
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.alPresionar);
      window.addEventListener('keyup', this.alSoltar);
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.marco);
    window.removeEventListener('keydown', this.alPresionar);
    window.removeEventListener('keyup', this.alSoltar);
  }

  protected empezar(): void {
    this.motor = new MotorCima(Date.now() % 100000);
    this.puntos.set(0);
    this.termino.set(false);
    this.jugando.set(true);
    this.anterior = performance.now();
    cancelAnimationFrame(this.marco);
    this.marco = requestAnimationFrame((t) => this.cuadro(t));
  }

  protected enviar(): void {
    this.terminado.emit(this.puntos());
  }

  protected tocar(evento: PointerEvent, inicio: boolean): void {
    if (!inicio && evento.buttons === 0) return;
    const caja = this.lienzo().nativeElement.getBoundingClientRect();
    this.direccion = evento.clientX - caja.left < caja.width / 2 ? -1 : 1;
  }

  protected soltar(): void {
    this.direccion = 0;
  }

  private teclado(evento: KeyboardEvent, abajo: boolean): void {
    const izquierda = evento.key === 'ArrowLeft' || evento.key === 'a';
    const derecha = evento.key === 'ArrowRight' || evento.key === 'd';
    if (!izquierda && !derecha) return;
    evento.preventDefault();
    this.teclas = abajo ? (izquierda ? -1 : 1) : 0;
  }

  private cargarImagen(url: string | null): void {
    this.imagen = null;
    if (!url) return;
    this.api.miniatura(url).subscribe({
      next: (blob) => {
        const imagen = new Image();
        imagen.onload = () => (this.imagen = imagen);
        imagen.src = URL.createObjectURL(blob);
      },
      error: () => (this.imagen = null),
    });
  }

  private cuadro(ahora: number): void {
    const dt = Math.min((ahora - this.anterior) / 1000, 0.033);
    this.anterior = ahora;
    this.motor.paso(dt, this.teclas !== 0 ? this.teclas : this.direccion);
    this.puntos.set(this.motor.puntaje);
    this.dibujar();
    if (this.motor.vivo) {
      this.marco = requestAnimationFrame((t) => this.cuadro(t));
    } else {
      this.jugando.set(false);
      this.termino.set(true);
    }
  }

  private dibujar(): void {
    const contexto = this.lienzo().nativeElement.getContext('2d');
    if (contexto === null) return;
    const pantallaY = (y: number) => ALTO - (y - this.motor.camara);
    contexto.clearRect(0, 0, ANCHO, ALTO);
    for (const p of this.motor.plataformas) {
      contexto.fillStyle = p.tipo === 'fragil' ? '#c98a5a' : p.tipo === 'movil' ? '#4a8fd6' : '#4caf6a';
      contexto.beginPath();
      contexto.roundRect(p.x, pantallaY(p.y), p.ancho, ALTO_PLATAFORMA, 6);
      contexto.fill();
    }
    for (const b of this.motor.burbujas) {
      contexto.strokeStyle = '#ffffff';
      contexto.fillStyle = 'rgba(255,255,255,0.55)';
      contexto.lineWidth = 3;
      contexto.beginPath();
      contexto.arc(b.x, pantallaY(b.y), RADIO_BURBUJA, 0, Math.PI * 2);
      contexto.fill();
      contexto.stroke();
    }
    const cx = this.motor.x;
    const cy = pantallaY(this.motor.y) - RADIO;
    contexto.save();
    contexto.beginPath();
    contexto.arc(cx, cy, RADIO, 0, Math.PI * 2);
    contexto.clip();
    if (this.imagen) {
      contexto.drawImage(this.imagen, cx - RADIO, cy - RADIO, RADIO * 2, RADIO * 2);
    } else {
      contexto.fillStyle = '#b84100';
      contexto.fillRect(cx - RADIO, cy - RADIO, RADIO * 2, RADIO * 2);
    }
    contexto.restore();
    contexto.strokeStyle = '#ffffff';
    contexto.lineWidth = 3;
    contexto.beginPath();
    contexto.arc(cx, cy, RADIO, 0, Math.PI * 2);
    contexto.stroke();
  }
}
