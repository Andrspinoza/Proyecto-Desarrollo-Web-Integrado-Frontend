import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, lastValueFrom } from 'rxjs';
import { CategoriaMercado, MotivoReporte, PublicacionMercadoApi } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { AnaliticaService } from '../../core/analitica';
import { Avisos } from '../../core/avisos.service';
import { mensajeDeError } from '../../core/errores';
import { CATEGORIAS, MOTIVOS, centimosDe, formatoPrecio, sinHashtags, sugerirCategoria, textoCategoria, textoEstado, unirHashtags } from '../../core/mercado';
import { Modal } from '../../ui/modal';
import { CarruselFotos } from '../../ui/carrusel-fotos';
import { reducirImagen } from '../../core/momentos';

@Component({
  selector: 'app-mercado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Modal, CarruselFotos],
  template: `
    <div class="max-w-4xl mx-auto">
      <div class="flex items-start justify-between gap-3 mb-4">
        <div>
          <h1 class="font-display font-extrabold text-3xl m-0">Mercado</h1>
          <p class="text-muted mt-1 mb-0">Libros, calculadoras, batas, cuartos y clases entre estudiantes de tu universidad.</p>
        </div>
        <button type="button" class="btn btn-primary shrink-0" (click)="publicando.set(true)"><span class="icon">add</span><span class="hidden sm:inline">Publicar</span></button>
      </div>

      <div class="flex gap-2 mb-3">
        <button type="button" class="chip cursor-pointer" [class.chip-on]="!mias()" (click)="verMias(false)">Explorar</button>
        <button type="button" class="chip cursor-pointer" [class.chip-on]="mias()" (click)="verMias(true)">Mis publicaciones</button>
      </div>

      @if (!mias()) {
        <form class="flex gap-2 mb-3" (submit)="buscar($event)">
          <input class="field flex-1" type="search" name="q" placeholder="Buscar en el mercado" aria-label="Buscar" [value]="texto()" (input)="texto.set($any($event.target).value)" />
          <button type="submit" class="btn btn-ghost" aria-label="Buscar" title="Buscar"><span class="icon">search</span></button>
        </form>
        <div class="flex flex-wrap gap-2 mb-4">
          <button type="button" class="chip cursor-pointer" [class.chip-on]="categoria() === null" (click)="elegirCategoria(null)">Todo</button>
          @for (c of categorias; track c.valor) {
            <button type="button" class="chip cursor-pointer" [class.chip-on]="categoria() === c.valor" (click)="elegirCategoria(c.valor)"><span class="icon !text-[18px]">{{ c.icono }}</span> {{ c.texto }}</button>
          }
        </div>
      }

      @if (cargando()) { <div class="card p-8 text-center text-muted">Cargando…</div> }
      @else if (lista().length === 0) {
        <div class="card p-8 text-center"><span class="icon text-brand !text-[40px]">storefront</span><p class="font-display text-lg font-bold mt-2 mb-1">{{ mias() ? 'Aún no publicaste nada' : 'No hay publicaciones todavía' }}</p><p class="text-muted m-0">Sé la primera persona en publicar.</p></div>
      } @else {
        <ul class="list-none p-0 m-0 grid sm:grid-cols-2 gap-4">
          @for (p of lista(); track p.id) {
            <li class="card p-4 flex flex-col rise">
              @if (p.photoUrls?.length) {
                <button type="button" class="relative mb-3 w-full h-32 overflow-hidden rounded-xl bg-subtle border-0 cursor-pointer" (click)="galeria.set(p)" [attr.aria-label]="'Ver fotos de ' + p.title">
                  <img [src]="p.photoUrls?.[0]" [alt]="'Foto de ' + p.title" class="w-full h-full object-cover" loading="lazy" />
                  <span class="absolute bottom-2 right-2 rounded-full bg-black/75 text-white px-3 py-1 text-xs font-bold">Ver fotos ({{ p.photoUrls?.length }})</span>
                </button>
              }
              <div class="flex items-start justify-between gap-2">
                <h2 class="font-display text-lg font-bold m-0 leading-snug break-words">{{ p.title }}</h2>
                <span class="chip shrink-0">{{ categoriaTexto(p.category) }}</span>
              </div>
              <p class="font-extrabold text-brand text-xl mt-2 mb-0">{{ precio(p.priceCents) }}</p>
              @if (sinTags(p.description); as d) { <p class="text-sm text-muted mt-2 mb-0 leading-relaxed break-words whitespace-pre-line">{{ d }}</p> }
              @if (p.tags.length) {
                <div class="flex flex-wrap gap-1.5 mt-2">
                  @for (t of p.tags; track t) { <button type="button" class="text-xs font-bold text-brand bg-transparent border-0 p-0 cursor-pointer hover:underline" [title]="'Ver más con #' + t" (click)="buscarTag(t)">#{{ t }}</button> }
                </div>
              }
              <div class="flex items-center gap-2 mt-4 pt-3 border-t border-line mt-auto">
                @if (p.mine) {
                  <span class="text-xs text-muted flex-1">{{ estado(p.status) }}</span>
                  @if (p.status === 'ACTIVE') {
                    <button type="button" class="btn btn-ghost !min-h-9" [disabled]="ocupado()" (click)="vendida(p)">Vendida</button>
                    <button type="button" class="btn btn-ghost !min-h-9" [disabled]="ocupado()" (click)="retirar(p)">Retirar</button>
                  }
                } @else {
                  <a [routerLink]="['/personas', p.sellerId]" class="btn btn-primary !min-h-9 flex-1" (click)="contactar(p)">Contactar a {{ p.sellerName }}</a>
                  <button type="button" class="btn btn-ghost !min-h-9" aria-label="Reportar" title="Reportar" (click)="reportando.set(p)"><span class="icon !text-[20px]">flag</span></button>
                }
              </div>
            </li>
          }
        </ul>
      }
    </div>

    @if (galeria(); as p) {
      <app-modal [titulo]="p.title" (cerrar)="galeria.set(null)">
        <div class="overflow-hidden rounded-xl"><app-carrusel-fotos [fotos]="p.photoUrls ?? []" [nombre]="p.title" [ajustar]="true" /></div>
        <p class="font-extrabold text-brand text-xl mt-3 mb-0">{{ precio(p.priceCents) }}</p>
        @if (sinTags(p.description); as d) { <p class="text-sm text-muted mt-2 mb-0 leading-relaxed break-words whitespace-pre-line">{{ d }}</p> }
        @if (p.mine) {
          <div class="flex flex-wrap gap-2 mt-3">
            @for (foto of p.photoUrls; track foto; let i = $index) {
              <button type="button" class="btn btn-ghost !min-h-9" [disabled]="ocupado()" (click)="galeria.set(null); quitarFoto(p, foto)">Quitar foto {{ i + 1 }}</button>
            }
          </div>
        }
      </app-modal>
    }

    @if (publicando()) {
      <app-modal titulo="Nueva publicación" (cerrar)="publicando.set(false)">
        <form class="flex flex-col gap-3" (submit)="publicar($event)">
          <input class="field" name="titulo" maxlength="80" placeholder="¿Qué ofreces? Ej.: Libro de Cálculo de Stewart" aria-label="Título" [value]="titulo()" (input)="escribirTitulo($any($event.target).value)" />
          <input class="field" name="hashtags" placeholder="Hashtags: #calculo #ingenieria" aria-label="Hashtags" title="Palabras clave para que te encuentren al buscar. Hasta 8." [value]="hashtags()" (input)="hashtags.set($any($event.target).value)" />
          <textarea class="field" name="descripcion" rows="3" maxlength="700" placeholder="Descripción: estado, edición, zona…" aria-label="Descripción" [value]="descripcion()" (input)="descripcion.set($any($event.target).value)"></textarea>
          <div>
            <p class="text-sm font-bold m-0 mb-2">¿Qué tipo es?</p>
            <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo">
              @for (c of categorias; track c.valor) {
                <button type="button" role="radio" class="chip cursor-pointer" [attr.aria-checked]="nuevaCategoria() === c.valor" [class.chip-on]="nuevaCategoria() === c.valor" (click)="elegirTipo(c.valor)"><span class="icon !text-[18px]">{{ c.icono }}</span> {{ c.texto }}</button>
              }
            </div>
          </div>
          <input class="field" name="precio" inputmode="decimal" placeholder="Precio en soles (0 si lo conversan)" aria-label="Precio" [value]="precio_()" (input)="precio_.set($any($event.target).value)" />
          <label class="text-sm font-bold">Fotos (hasta 4)
            <input class="field mt-1" type="file" accept="image/jpeg,image/png,image/webp" multiple (change)="seleccionarFotos($event)" />
          </label>
          @if (fotos().length) { <p class="text-xs text-muted m-0">{{ fotos().length }} foto(s) seleccionada(s).</p> }
          @if (error()) { <p class="error-text m-0">{{ error() }}</p> }
          <p class="text-xs text-muted m-0">No se permiten tesis o exámenes hechos, drogas, armas, apuestas ni contenido sexual. Con tres reportes la publicación se oculta.</p>
          <button type="submit" class="btn btn-primary" [disabled]="ocupado()">Publicar</button>
        </form>
      </app-modal>
    }

    @if (reportando(); as r) {
      <app-modal [titulo]="'Reportar «' + r.title + '»'" (cerrar)="reportando.set(null)">
        <div class="flex flex-col gap-3">
          <select class="field" aria-label="Motivo" [value]="motivo()" (change)="motivo.set($any($event.target).value)">
            @for (m of motivos; track m.valor) { <option [value]="m.valor">{{ m.texto }}</option> }
          </select>
          <textarea class="field" rows="3" maxlength="500" placeholder="Cuéntanos qué pasó (opcional)" aria-label="Detalle" [value]="detalle()" (input)="detalle.set($any($event.target).value)"></textarea>
          <button type="button" class="btn btn-primary" [disabled]="ocupado()" (click)="reportar(r)">Enviar reporte</button>
        </div>
      </app-modal>
    }
  `,
})
export class Mercado implements OnInit {
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  private readonly analitica = inject(AnaliticaService);

  protected readonly categorias = CATEGORIAS;
  protected readonly motivos = MOTIVOS;
  protected readonly lista = signal<PublicacionMercadoApi[]>([]);
  protected readonly cargando = signal(true);
  protected readonly ocupado = signal(false);
  protected readonly mias = signal(false);
  protected readonly categoria = signal<CategoriaMercado | null>(null);
  protected readonly texto = signal('');
  protected readonly publicando = signal(false);
  protected readonly galeria = signal<PublicacionMercadoApi | null>(null);
  protected readonly nuevaCategoria = signal<CategoriaMercado | null>(null);
  private tipoAMano = false;
  protected readonly titulo = signal('');
  protected readonly hashtags = signal('');
  protected readonly descripcion = signal('');
  protected readonly precio_ = signal('');
  protected readonly fotos = signal<File[]>([]);
  protected readonly error = signal('');
  protected readonly reportando = signal<PublicacionMercadoApi | null>(null);
  protected readonly motivo = signal<MotivoReporte>('SCAM');
  protected readonly detalle = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  protected categoriaTexto(c: CategoriaMercado): string {
    return textoCategoria(c);
  }

  protected precio(c: number): string {
    return formatoPrecio(c);
  }

  protected estado(e: PublicacionMercadoApi['status']): string {
    return textoEstado(e);
  }

  protected verMias(valor: boolean): void {
    this.mias.set(valor);
    this.cargar();
  }

  protected elegirCategoria(c: CategoriaMercado | null): void {
    this.categoria.set(c);
    this.cargar();
  }

  protected buscar(evento: Event): void {
    evento.preventDefault();
    this.cargar();
  }

  protected sinTags(texto: string): string {
    return sinHashtags(texto);
  }

  protected escribirTitulo(valor: string): void {
    this.titulo.set(valor);
    if (this.tipoAMano) return;
    const sugerida = sugerirCategoria(valor);
    if (sugerida !== null) this.nuevaCategoria.set(sugerida);
  }

  protected elegirTipo(c: CategoriaMercado): void {
    this.tipoAMano = true;
    this.nuevaCategoria.set(c);
  }

  protected buscarTag(tag: string): void {
    this.mias.set(false);
    this.texto.set(tag);
    this.analitica.capturar('mercado_hashtag', { tag });
    this.cargar();
  }

  protected contactar(p: PublicacionMercadoApi): void {
    this.analitica.capturar('mercado_contacto', { categoria: p.category });
  }

  protected seleccionarFotos(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const archivos = Array.from(campo.files ?? []);
    if (archivos.length > 4) {
      this.error.set('Elige hasta 4 fotos.');
      campo.value = '';
      this.fotos.set([]);
      return;
    }
    this.error.set('');
    this.fotos.set(archivos);
  }

  protected quitarFoto(p: PublicacionMercadoApi, url: string): void {
    const clave = url.split('/').pop();
    if (clave) this.accion(this.api.quitarFotoPublicacion(p.id, clave), 'Foto eliminada.');
  }

  protected async publicar(evento: Event): Promise<void> {
    evento.preventDefault();
    const centimos = this.precio_().trim() === '' ? 0 : centimosDe(this.precio_());
    if (centimos === null) {
      this.error.set('Escribe un precio válido, por ejemplo 45 o 45.50.');
      return;
    }
    const categoria = this.nuevaCategoria();
    if (categoria === null) {
      this.error.set('Elige qué tipo es tu publicación.');
      return;
    }
    const tags = unirHashtags(this.hashtags());
    const descripcion = [this.descripcion().trim(), tags].filter((t) => t !== '').join('\n\n');
    this.error.set('');
    this.ocupado.set(true);
    let fotos: Blob[];
    try {
      fotos = await Promise.all(this.fotos().map((f) => reducirImagen(f)));
      if (fotos.some((f) => f.size > 1_048_576)) throw new Error('size');
    } catch {
      this.ocupado.set(false);
      this.error.set('No pudimos procesar las fotos. Prueba con imágenes JPEG, PNG o WebP más pequeñas.');
      return;
    }
    this.api.publicarEnMercado({ category: categoria, title: this.titulo(), description: descripcion, priceCents: centimos }).subscribe({
      next: async (publicacion) => {
        let fallidas = 0;
        for (const foto of fotos) {
          try { await lastValueFrom(this.api.subirFotoPublicacion(publicacion.id, foto)); }
          catch { fallidas++; }
        }
        this.ocupado.set(false);
        this.publicando.set(false);
        this.titulo.set('');
        this.hashtags.set('');
        this.nuevaCategoria.set(null);
        this.tipoAMano = false;
        this.descripcion.set('');
        this.precio_.set('');
        this.fotos.set([]);
        if (fallidas) this.avisos.error(`Publicación creada, pero no se subieron ${fallidas} foto(s).`);
        else this.avisos.ok('Publicación creada.');
        this.verMias(true);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.error.set(mensajeDeError(e, 'No pudimos publicar.'));
      },
    });
  }

  protected vendida(p: PublicacionMercadoApi): void {
    this.accion(this.api.marcarVendida(p.id), 'Marcada como vendida.');
  }

  protected retirar(p: PublicacionMercadoApi): void {
    this.accion(this.api.retirarPublicacion(p.id), 'Publicación retirada.');
  }

  protected reportar(p: PublicacionMercadoApi): void {
    this.ocupado.set(true);
    this.api.reportarPublicacion(p.id, this.motivo(), this.detalle()).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.reportando.set(null);
        this.detalle.set('');
        this.avisos.ok('Gracias, revisaremos la publicación.');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private accion(llamada: Observable<unknown>, mensaje: string): void {
    this.ocupado.set(true);
    llamada.subscribe({
      next: () => {
        this.ocupado.set(false);
        this.avisos.ok(mensaje);
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    const fuente = this.mias() ? this.api.misPublicaciones() : this.api.publicacionesMercado(this.categoria(), this.texto());
    fuente.subscribe({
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
