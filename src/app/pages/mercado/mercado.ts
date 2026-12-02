import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoriaMercado, MotivoReporte, PublicacionMercadoApi } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { AnaliticaService } from '../../core/analitica';
import { Avisos } from '../../core/avisos.service';
import { mensajeDeError } from '../../core/errores';
import { CATEGORIAS, MOTIVOS, centimosDe, formatoPrecio, textoCategoria, textoEstado } from '../../core/mercado';
import { Modal } from '../../ui/modal';

@Component({
  selector: 'app-mercado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Modal],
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
          <button type="submit" class="btn btn-ghost" aria-label="Buscar"><span class="icon">search</span></button>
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
              <div class="flex items-start justify-between gap-2">
                <h2 class="font-display text-lg font-bold m-0 leading-snug break-words">{{ p.title }}</h2>
                <span class="chip shrink-0">{{ categoriaTexto(p.category) }}</span>
              </div>
              <p class="font-extrabold text-brand text-xl mt-2 mb-0">{{ precio(p.priceCents) }}</p>
              @if (p.description) { <p class="text-sm text-muted mt-2 mb-0 leading-relaxed break-words">{{ p.description }}</p> }
              <div class="flex items-center gap-2 mt-4 pt-3 border-t border-line mt-auto">
                @if (p.mine) {
                  <span class="text-xs text-muted flex-1">{{ estado(p.status) }}</span>
                  @if (p.status === 'ACTIVE') {
                    <button type="button" class="btn btn-ghost !min-h-9" [disabled]="ocupado()" (click)="vendida(p)">Vendida</button>
                    <button type="button" class="btn btn-ghost !min-h-9" [disabled]="ocupado()" (click)="retirar(p)">Retirar</button>
                  }
                } @else {
                  <a [routerLink]="['/personas', p.sellerId]" class="btn btn-primary !min-h-9 flex-1" (click)="contactar(p)">Contactar a {{ p.sellerName }}</a>
                  <button type="button" class="btn btn-ghost !min-h-9" aria-label="Reportar" (click)="reportando.set(p)"><span class="icon !text-[20px]">flag</span></button>
                }
              </div>
            </li>
          }
        </ul>
      }
    </div>

    @if (publicando()) {
      <app-modal titulo="Nueva publicación" (cerrar)="publicando.set(false)">
        <form class="flex flex-col gap-3" (submit)="publicar($event)">
          <select class="field" name="categoria" aria-label="Categoría" [value]="nuevaCategoria()" (change)="nuevaCategoria.set($any($event.target).value)">
            @for (c of categorias; track c.valor) { <option [value]="c.valor">{{ c.texto }}</option> }
          </select>
          <input class="field" name="titulo" maxlength="80" placeholder="Título" aria-label="Título" [value]="titulo()" (input)="titulo.set($any($event.target).value)" />
          <textarea class="field" name="descripcion" rows="3" maxlength="1000" placeholder="Descripción: estado, edición, zona…" aria-label="Descripción" [value]="descripcion()" (input)="descripcion.set($any($event.target).value)"></textarea>
          <input class="field" name="precio" inputmode="decimal" placeholder="Precio en soles (0 si lo conversan)" aria-label="Precio" [value]="precio_()" (input)="precio_.set($any($event.target).value)" />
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
  protected readonly nuevaCategoria = signal<CategoriaMercado>('BOOK');
  protected readonly titulo = signal('');
  protected readonly descripcion = signal('');
  protected readonly precio_ = signal('');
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

  protected contactar(p: PublicacionMercadoApi): void {
    this.analitica.capturar('mercado_contacto', { categoria: p.category });
  }

  protected publicar(evento: Event): void {
    evento.preventDefault();
    const centimos = this.precio_().trim() === '' ? 0 : centimosDe(this.precio_());
    if (centimos === null) {
      this.error.set('Escribe un precio válido, por ejemplo 45 o 45.50.');
      return;
    }
    this.error.set('');
    this.ocupado.set(true);
    this.api.publicar({ category: this.nuevaCategoria(), title: this.titulo(), description: this.descripcion(), priceCents: centimos }).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.publicando.set(false);
        this.titulo.set('');
        this.descripcion.set('');
        this.precio_.set('');
        this.avisos.ok('Publicación creada.');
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

  private accion(llamada: ReturnType<Api['marcarVendida']> | ReturnType<Api['retirarPublicacion']>, mensaje: string): void {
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
    const fuente = this.mias() ? this.api.misPublicaciones() : this.api.publicaciones(this.categoria(), this.texto());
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
