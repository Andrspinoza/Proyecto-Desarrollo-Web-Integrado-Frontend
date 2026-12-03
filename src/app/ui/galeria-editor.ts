import { ChangeDetectionStrategy, Component, inject, input, signal, effect } from '@angular/core';
import { Api } from '../core/api.service';
import { Avisos } from '../core/avisos.service';
import { mensajeDeError } from '../core/errores';
import { reducirImagen } from '../core/momentos';

export const MAXIMO_GALERIA = 5;

export function claveDeFoto(url: string): string {
  return url.substring(url.lastIndexOf('/') + 1);
}

@Component({
  selector: 'app-galeria-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="text-sm text-muted m-0 mb-3">Se ven en el carrusel de tu perfil, después de tu foto principal. Hasta {{ maximo }}.</p>
    <div class="grid grid-cols-3 sm:grid-cols-5 gap-2">
      @for (url of fotos(); track url) {
        <div class="relative aspect-[4/5] rounded-xl overflow-hidden bg-subtle">
          <img [src]="url" alt="Foto de tu galería" class="w-full h-full object-cover" />
          <button type="button" class="absolute top-1 right-1 h-8 w-8 grid place-items-center rounded-full bg-black/60 text-white border-0 cursor-pointer" aria-label="Quitar foto" title="Quitar foto" [disabled]="ocupado()" (click)="quitar(url)"><span class="icon !text-[18px]">close</span></button>
        </div>
      }
      @if (fotos().length < maximo) {
        <label class="aspect-[4/5] rounded-xl border-2 border-dashed border-line grid place-items-center text-muted cursor-pointer hover:bg-subtle" title="Agregar una foto">
          <span class="flex flex-col items-center gap-1 text-xs font-bold"><span class="icon !text-[28px]">{{ ocupado() ? 'hourglass_top' : 'add_photo_alternate' }}</span>{{ ocupado() ? 'Subiendo…' : 'Agregar' }}</span>
          <input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp" [disabled]="ocupado()" (change)="agregar($event)" />
        </label>
      }
    </div>
  `,
})
export class GaleriaEditor {
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  readonly iniciales = input<string[]>([]);
  protected readonly fotos = signal<string[]>([]);
  protected readonly ocupado = signal(false);
  protected readonly maximo = MAXIMO_GALERIA;

  constructor() {
    effect(() => this.fotos.set([...this.iniciales()]));
  }

  protected async agregar(evento: Event): Promise<void> {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0];
    entrada.value = '';
    if (!archivo) return;
    this.ocupado.set(true);
    try {
      const imagen = await reducirImagen(archivo);
      this.api.agregarFotoGaleria(imagen).subscribe({
        next: (r) => {
          this.ocupado.set(false);
          this.fotos.update((l) => [...l, r.photoUrl]);
        },
        error: (e: unknown) => {
          this.ocupado.set(false);
          this.avisos.error(mensajeDeError(e, 'No pudimos subir la foto.'));
        },
      });
    } catch {
      this.ocupado.set(false);
      this.avisos.error('Esa imagen no se pudo leer. Prueba con un JPG o PNG.');
    }
  }

  protected quitar(url: string): void {
    this.ocupado.set(true);
    this.api.quitarFotoGaleria(claveDeFoto(url)).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.fotos.update((l) => l.filter((x) => x !== url));
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos quitar la foto.'));
      },
    });
  }
}
