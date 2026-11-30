import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { Universidad } from '../core/api.models';
import { metaUniversidad } from '../core/universidades';
import { UniBadge } from './uni-badge';

function sinTildes(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function filtrarUniversidades(universidades: Universidad[], busqueda: string): Universidad[] {
  const texto = sinTildes(busqueda.trim());
  if (!texto) return universidades;
  return universidades.filter((u) => {
    const meta = metaUniversidad(u.emailDomain);
    return [meta.sigla, meta.nombre, u.name, u.emailDomain].some((campo) => sinTildes(campo).includes(texto));
  });
}

@Component({
  selector: 'app-selector-universidad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UniBadge],
  template: `
    <div class="relative">
      <button
        type="button"
        id="universidad"
        class="field flex items-center gap-3 text-left cursor-pointer"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls="lista-universidades"
        [attr.aria-expanded]="abierto()"
        (click)="alternar()"
        (keydown)="teclaEnBoton($event)"
      >
        @if (seleccionada(); as u) {
          <app-uni-badge [dominio]="u.emailDomain" [tam]="32" />
          <span class="flex-1 min-w-0 truncate"><strong>{{ sigla(u) }}</strong> <span class="text-muted">· {{ nombre(u) }}</span></span>
        } @else {
          <span class="icon text-muted">school</span>
          <span class="flex-1 text-muted">Selecciona tu universidad</span>
        }
        <span class="icon text-muted transition-transform" [class.rotate-180]="abierto()">expand_more</span>
      </button>

      @if (abierto()) {
        <div class="absolute z-30 mt-1 w-full card !p-0 overflow-hidden shadow-lg">
          <div class="p-2 border-b border-line">
            <input
              #buscador
              class="field !min-h-10"
              placeholder="Busca por nombre o sigla"
              autocomplete="off"
              aria-label="Buscar universidad"
              aria-controls="lista-universidades"
              [attr.aria-activedescendant]="activa() >= 0 ? 'uni-' + activa() : null"
              [value]="busqueda()"
              (input)="buscar($any($event.target).value)"
              (keydown)="teclaEnBuscador($event)"
            />
          </div>
          <ul id="lista-universidades" role="listbox" class="list-none m-0 p-1 max-h-80 overflow-y-auto">
            @for (u of filtradas(); track u.id; let i = $index) {
              <li
                [id]="'uni-' + i"
                role="option"
                [attr.aria-selected]="u.id === valor()"
                class="flex items-center gap-3 px-2.5 py-2 rounded-lg cursor-pointer"
                [class.bg-subtle]="i === activa()"
                [class.text-brand]="u.id === valor()"
                (mouseenter)="activa.set(i)"
                (mousedown)="$event.preventDefault()"
                (click)="elegir(u)"
              >
                <app-uni-badge [dominio]="u.emailDomain" [tam]="44" />
                <span class="flex-1 min-w-0 leading-tight">
                  <strong class="block text-sm">{{ sigla(u) }}</strong>
                  <span class="block text-xs text-muted truncate">{{ nombre(u) }}</span>
                </span>
                @if (u.id === valor()) { <span class="icon !text-[20px]">check</span> }
              </li>
            } @empty {
              <li class="px-3 py-4 text-sm text-muted text-center">No encontramos esa universidad.</li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class SelectorUniversidad {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly universidades = input.required<Universidad[]>();
  readonly valor = input<number | null>(null);
  readonly cambio = output<number>();

  protected readonly abierto = signal(false);
  protected readonly busqueda = signal('');
  protected readonly activa = signal(-1);
  protected readonly filtradas = computed(() => filtrarUniversidades(this.universidades(), this.busqueda()));
  protected readonly seleccionada = computed(() => this.universidades().find((u) => u.id === this.valor()) ?? null);

  protected sigla(u: Universidad): string {
    return metaUniversidad(u.emailDomain).sigla;
  }

  protected nombre(u: Universidad): string {
    const meta = metaUniversidad(u.emailDomain);
    return meta.nombre === meta.sigla ? u.name : meta.nombre;
  }

  protected alternar(): void {
    if (this.abierto()) return this.cerrar();
    this.busqueda.set('');
    this.activa.set(this.universidades().findIndex((u) => u.id === this.valor()));
    this.abierto.set(true);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLInputElement>('input')?.focus());
  }

  protected buscar(texto: string): void {
    this.busqueda.set(texto);
    this.activa.set(texto.trim() && this.filtradas().length ? 0 : -1);
  }

  protected elegir(u: Universidad): void {
    this.cambio.emit(u.id);
    this.cerrar();
    this.host.nativeElement.querySelector<HTMLButtonElement>('button')?.focus();
  }

  protected teclaEnBoton(evento: KeyboardEvent): void {
    if (!this.abierto() && (evento.key === 'ArrowDown' || evento.key === 'ArrowUp')) {
      evento.preventDefault();
      this.alternar();
    }
  }

  protected teclaEnBuscador(evento: KeyboardEvent): void {
    const total = this.filtradas().length;
    if (evento.key === 'ArrowDown' && total) {
      evento.preventDefault();
      this.activa.set(this.activa() < 0 ? 0 : (this.activa() + 1) % total);
    } else if (evento.key === 'ArrowUp' && total) {
      evento.preventDefault();
      this.activa.set(this.activa() <= 0 ? total - 1 : this.activa() - 1);
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      const u = this.filtradas()[this.activa()];
      if (u) this.elegir(u);
    } else if (evento.key === 'Escape') {
      evento.preventDefault();
      this.cerrar();
      this.host.nativeElement.querySelector<HTMLButtonElement>('button')?.focus();
    } else if (evento.key === 'Tab') {
      this.cerrar();
    }
  }

  @HostListener('document:mousedown', ['$event'])
  protected clicFuera(evento: MouseEvent): void {
    if (this.abierto() && !this.host.nativeElement.contains(evento.target as Node)) this.cerrar();
  }

  private cerrar(): void {
    this.abierto.set(false);
    this.activa.set(-1);
  }
}
