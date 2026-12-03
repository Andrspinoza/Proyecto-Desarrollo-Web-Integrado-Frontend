import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ItemAcademicoApi, MaterialApi, MotivoAcademico, OrdenRanking, ProfesorDetalleApi, ProfesorRankingApi, TipoMaterial } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { MOTIVOS_ACADEMICOS, TIPOS_MATERIAL, archivoValido, estrellas, extensionDe, textoTipoMaterial } from '../../core/academico';
import { Avisos } from '../../core/avisos.service';
import { mensajeDeError } from '../../core/errores';
import { Modal } from '../../ui/modal';

type Pestana = 'material' | 'profesores';

@Component({
  selector: 'app-academico',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, Modal],
  template: `
    <div class="max-w-4xl mx-auto">
      <div class="flex items-start justify-between gap-3 mb-4">
        <div>
          <h1 class="font-display font-extrabold text-3xl m-0">Repositorio académico</h1>
          <p class="text-muted mt-1 mb-0">Material de clases y reseñas de profesores de tu universidad.</p>
        </div>
        @if (pestana() === 'material') { <button type="button" class="btn btn-primary shrink-0" (click)="compartiendo.set(true)"><span class="icon">upload</span><span class="hidden sm:inline">Compartir</span></button> }
      </div>
      <div class="flex gap-2 mb-4">
        <button type="button" class="chip cursor-pointer" [class.chip-on]="pestana() === 'material'" (click)="pestana.set('material')">Material</button>
        <button type="button" class="chip cursor-pointer" [class.chip-on]="pestana() === 'profesores'" (click)="pestana.set('profesores'); buscarProfesores()">Profesores</button>
      </div>

      @if (pestana() === 'material') {
        <div class="flex gap-2 mb-4">
          <select class="field flex-1" aria-label="Curso" [value]="cursoFiltro() ?? ''" (change)="filtrarCurso($any($event.target).value)">
            <option value="">Todos los cursos</option>
            @for (c of cursos(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
          </select>
        </div>
        @if (materiales().length === 0) {
          <div class="card p-8 text-center"><span class="icon text-brand !text-[40px]">menu_book</span><p class="font-display text-lg font-bold mt-2 mb-1">Aún no hay material</p><p class="text-muted m-0">Comparte tus apuntes y ayuda a tu promoción.</p></div>
        } @else {
          <ul class="list-none p-0 m-0 grid sm:grid-cols-2 gap-3">
            @for (m of materiales(); track m.id) {
              <li class="card p-4 flex flex-col">
                <div class="flex items-start justify-between gap-2"><h2 class="font-display text-lg font-bold m-0 break-words">{{ m.title }}</h2><span class="chip shrink-0">{{ tipo(m.kind) }}</span></div>
                <p class="text-sm text-muted mt-1 mb-0">{{ m.courseName }}{{ m.professorName ? ' · ' + m.professorName : '' }}</p>
                @if (m.description) { <p class="text-sm mt-2 mb-0 break-words">{{ m.description }}</p> }
                <div class="flex gap-2 mt-3 pt-3 border-t border-line mt-auto">
                  <button type="button" class="btn btn-primary !min-h-9 flex-1" (click)="descargar(m)"><span class="icon !text-[18px]">download</span> Descargar</button>
                  @if (m.mine) { <button type="button" class="btn btn-ghost !min-h-9" (click)="retirar(m)">Retirar</button> }
                  @else { <button type="button" class="btn btn-ghost !min-h-9" aria-label="Reportar" title="Reportar" (click)="reportando.set({ tipo: 'MATERIAL', id: m.id })"><span class="icon !text-[18px]">flag</span></button> }
                </div>
              </li>
            }
          </ul>
        }
      } @else {
        <form class="flex gap-2 mb-4" (submit)="$event.preventDefault(); buscarProfesores()">
          <input class="field flex-1" type="search" placeholder="Buscar profesor por nombre" aria-label="Buscar profesor" [value]="textoProfesor()" (input)="textoProfesor.set($any($event.target).value)" />
          <button type="submit" class="btn btn-ghost"><span class="icon">search</span></button>
        </form>
        @if (textoProfesor().trim() === '') {
          <div class="flex items-center justify-between gap-2 mb-3">
            <h2 class="font-display text-xl font-bold m-0">Muro de profesores</h2>
            <div class="flex gap-2">
              <button type="button" class="chip cursor-pointer" [class.chip-on]="orden() === 'BEST'" title="Más estrellas; con pocas reseñas cuenta menos" (click)="cambiarOrden('BEST')"><span class="icon !text-[18px]">star</span> Mejor valorados</button>
              <button type="button" class="chip cursor-pointer" [class.chip-on]="orden() === 'EASIEST'" title="Menor dificultad según las reseñas" (click)="cambiarOrden('EASIEST')"><span class="icon !text-[18px]">sentiment_satisfied</span> Más llevaderos</button>
            </div>
          </div>
          @if (ranking().length === 0) {
            <div class="card p-6 text-center text-muted mb-4">Aún no hay reseñas. Busca a tu profesor y cuéntanos cómo enseña.</div>
          } @else {
            <ol class="list-none p-0 m-0 flex flex-col gap-2 mb-6">
              @for (r of ranking(); track r.id; let i = $index) {
                <li>
                  <button type="button" class="card w-full text-left p-4 cursor-pointer border-0 flex items-center gap-3" (click)="abrirProfesor(r.id)">
                    <span class="h-9 w-9 shrink-0 rounded-full grid place-items-center font-extrabold" [class.bg-brand]="i < 3" [class.text-white]="i < 3" [class.bg-subtle]="i >= 3">{{ i + 1 }}</span>
                    <span class="flex-1 min-w-0">
                      <span class="flex items-center gap-2 flex-wrap">
                        <span class="font-bold truncate">{{ r.name }}</span>
                        @if (r.recommended) { <span class="chip chip-on !min-h-6 !text-xs" title="Al menos 2 reseñas y 4 estrellas o más"><span class="icon !text-[14px]">thumb_up</span> Recomendado</span> }
                      </span>
                      <span class="block text-sm mt-0.5"><span class="text-[#f5a524]" [attr.aria-label]="r.averageRating + ' de 5 estrellas'">{{ estrellas(r.averageRating) }}</span> <span class="font-bold">{{ r.averageRating }}</span> <span class="text-muted">· dificultad {{ r.averageDifficulty }}/5 · {{ r.reviewCount }} {{ r.reviewCount === 1 ? 'reseña' : 'reseñas' }}</span></span>
                    </span>
                    <span class="icon text-muted">chevron_right</span>
                  </button>
                </li>
              }
            </ol>
          }
          <h3 class="font-display text-base font-bold m-0 mb-2">Todos los profesores</h3>
        }
        <ul class="list-none p-0 m-0 flex flex-col gap-2">
          @for (p of profesores(); track p.id) {
            <li><button type="button" class="card w-full text-left p-4 cursor-pointer border-0 font-bold" (click)="abrirProfesor(p.id)">{{ p.name }}</button></li>
          }
        </ul>
        @if (textoProfesor().trim().length >= 3) {
          <button type="button" class="btn btn-ghost mt-3" (click)="agregarProfesor()"><span class="icon">person_add</span> Agregar «{{ textoProfesor().trim() }}»</button>
        }
      }
    </div>

    @if (compartiendo()) {
      <app-modal titulo="Compartir material" (cerrar)="compartiendo.set(false)">
        <form class="flex flex-col gap-3" (submit)="compartir($event)">
          <select class="field" aria-label="Curso" [value]="cursoNuevo() ?? ''" (change)="cursoNuevo.set(+$any($event.target).value || null)">
            <option value="">Elige el curso</option>
            @for (c of cursos(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
          </select>
          <div class="flex gap-2">
            <input class="field flex-1" placeholder="¿No está? Escribe el curso" aria-label="Nuevo curso" [value]="nombreCurso()" (input)="nombreCurso.set($any($event.target).value)" />
            <button type="button" class="btn btn-ghost" [disabled]="nombreCurso().trim().length < 3" (click)="agregarCurso()">Agregar</button>
          </div>
          <select class="field" aria-label="Tipo" [value]="tipoNuevo()" (change)="tipoNuevo.set($any($event.target).value)">
            @for (t of tipos; track t.valor) { <option [value]="t.valor">{{ t.texto }}</option> }
          </select>
          <input class="field" maxlength="100" placeholder="Título" aria-label="Título" [value]="titulo()" (input)="titulo.set($any($event.target).value)" />
          <textarea class="field" rows="2" maxlength="500" placeholder="Descripción (opcional)" aria-label="Descripción" [value]="descripcion()" (input)="descripcion.set($any($event.target).value)"></textarea>
          <label class="btn btn-ghost cursor-pointer"><span class="icon">attach_file</span> {{ archivo() ? 'Cambiar archivo' : 'Elegir PDF, JPG o PNG (1 MB)' }}<input type="file" class="sr-only" accept="application/pdf,image/jpeg,image/png" (change)="elegirArchivo($event)" /></label>
          @if (error()) { <p class="error-text m-0">{{ error() }}</p> }
          <p class="text-xs text-muted m-0">No subas exámenes resueltos ni trabajos para vender. Tu nombre no se muestra.</p>
          <button type="submit" class="btn btn-primary" [disabled]="ocupado() || !cursoNuevo() || !archivo() || titulo().trim().length < 3">Compartir</button>
        </form>
      </app-modal>
    }

    @if (profesor(); as p) {
      <app-modal [titulo]="p.name" (cerrar)="profesor.set(null)">
        <div class="flex flex-col gap-3">
          <p class="m-0"><span class="text-xl text-brand">{{ estrellas(p.averageRating) }}</span> {{ p.averageRating | number: '1.1-1' }} · dificultad {{ p.averageDifficulty | number: '1.1-1' }} · {{ p.reviewCount }} {{ p.reviewCount === 1 ? 'reseña' : 'reseñas' }}</p>
          <ul class="list-none p-0 m-0 divide-y divide-line">
            @for (r of p.reviews; track r.id) {
              <li class="py-2">
                <p class="m-0 text-sm"><span class="text-brand">{{ estrellas(r.rating) }}</span> · dificultad {{ r.difficulty }}/5{{ r.courseName ? ' · ' + r.courseName : '' }} · {{ r.createdAt | date: 'd MMM y' }}</p>
                <p class="m-0 break-words">{{ r.text }}</p>
                @if (!r.mine) { <button type="button" class="border-0 bg-transparent text-xs text-muted cursor-pointer p-0 mt-1" (click)="reportando.set({ tipo: 'REVIEW', id: r.id })">Reportar</button> }
              </li>
            }
          </ul>
          <form class="flex flex-col gap-2 pt-2 border-t border-line" (submit)="resenar($event, p.id)">
            <p class="m-0 font-bold">Tu reseña (anónima)</p>
            <label class="text-sm">Calificación {{ calificacion() }}/5 <input type="range" min="1" max="5" [value]="calificacion()" (input)="calificacion.set(+$any($event.target).value)" class="w-full" /></label>
            <label class="text-sm">Dificultad {{ dificultad() }}/5 <input type="range" min="1" max="5" [value]="dificultad()" (input)="dificultad.set(+$any($event.target).value)" class="w-full" /></label>
            <textarea class="field" rows="3" maxlength="500" placeholder="¿Cómo enseña? ¿Cómo evalúa?" aria-label="Reseña" [value]="resena()" (input)="resena.set($any($event.target).value)"></textarea>
            <button type="submit" class="btn btn-primary" [disabled]="ocupado() || resena().trim().length < 10">Publicar reseña</button>
          </form>
        </div>
      </app-modal>
    }

    @if (reportando(); as r) {
      <app-modal titulo="Reportar" (cerrar)="reportando.set(null)">
        <div class="flex flex-col gap-2">
          @for (m of motivos; track m.valor) { <button type="button" class="btn btn-ghost !justify-start" [disabled]="ocupado()" (click)="reportar(r, m.valor)">{{ m.texto }}</button> }
        </div>
      </app-modal>
    }
  `,
})
export class Academico implements OnInit {
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);

  protected readonly tipos = TIPOS_MATERIAL;
  protected readonly motivos = MOTIVOS_ACADEMICOS;
  protected readonly estrellas = estrellas;
  protected readonly pestana = signal<Pestana>('material');
  protected readonly cursos = signal<ItemAcademicoApi[]>([]);
  protected readonly cursoFiltro = signal<number | null>(null);
  protected readonly materiales = signal<MaterialApi[]>([]);
  protected readonly profesores = signal<ItemAcademicoApi[]>([]);
  protected readonly textoProfesor = signal('');
  protected readonly ranking = signal<ProfesorRankingApi[]>([]);
  protected readonly orden = signal<OrdenRanking>('BEST');
  protected readonly profesor = signal<ProfesorDetalleApi | null>(null);
  protected readonly compartiendo = signal(false);
  protected readonly cursoNuevo = signal<number | null>(null);
  protected readonly nombreCurso = signal('');
  protected readonly tipoNuevo = signal<TipoMaterial>('NOTES');
  protected readonly titulo = signal('');
  protected readonly descripcion = signal('');
  protected readonly archivo = signal<File | null>(null);
  protected readonly error = signal('');
  protected readonly ocupado = signal(false);
  protected readonly calificacion = signal(4);
  protected readonly dificultad = signal(3);
  protected readonly resena = signal('');
  protected readonly reportando = signal<{ tipo: 'MATERIAL' | 'REVIEW'; id: number } | null>(null);

  ngOnInit(): void {
    this.cargarCursos();
    this.cargarMateriales();
  }

  protected tipo(t: TipoMaterial): string {
    return textoTipoMaterial(t);
  }

  protected filtrarCurso(valor: string): void {
    this.cursoFiltro.set(valor ? Number(valor) : null);
    this.cargarMateriales();
  }

  protected agregarCurso(): void {
    this.api.agregarCurso(this.nombreCurso().trim()).subscribe({
      next: (c) => {
        this.nombreCurso.set('');
        this.cursoNuevo.set(c.id);
        this.cargarCursos();
      },
      error: (e: unknown) => this.error.set(mensajeDeError(e)),
    });
  }

  protected elegirArchivo(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0] ?? null;
    campo.value = '';
    if (!archivo) return;
    const problema = archivoValido(archivo.type, archivo.size);
    this.error.set(problema ?? '');
    this.archivo.set(problema ? null : archivo);
  }

  protected compartir(evento: Event): void {
    evento.preventDefault();
    const archivo = this.archivo();
    const curso = this.cursoNuevo();
    if (!archivo || !curso) return;
    this.ocupado.set(true);
    this.api.compartirMaterial({ courseId: curso, professorId: null, kind: this.tipoNuevo(), title: this.titulo().trim(), description: this.descripcion().trim(), archivo, nombre: `material.${extensionDe(archivo.type)}` }).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.compartiendo.set(false);
        this.titulo.set('');
        this.descripcion.set('');
        this.archivo.set(null);
        this.avisos.ok('Material compartido.');
        this.cargarMateriales();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.error.set(mensajeDeError(e, 'No pudimos compartirlo.'));
      },
    });
  }

  protected descargar(m: MaterialApi): void {
    this.api.archivoMaterial(m.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `${m.title}.${extensionDe(m.contentType)}`;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected retirar(m: MaterialApi): void {
    this.api.retirarMaterial(m.id).subscribe({
      next: () => {
        this.avisos.ok('Material retirado.');
        this.cargarMateriales();
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected cambiarOrden(orden: OrdenRanking): void {
    this.orden.set(orden);
    this.cargarRanking();
  }

  private cargarRanking(): void {
    this.api.rankingProfesores(this.orden()).subscribe({ next: (l) => this.ranking.set(l), error: () => this.ranking.set([]) });
  }

  protected buscarProfesores(): void {
    if (this.textoProfesor().trim() === '') this.cargarRanking();
    this.api.profesores(this.textoProfesor().trim()).subscribe({ next: (l) => this.profesores.set(l), error: () => this.profesores.set([]) });
  }

  protected agregarProfesor(): void {
    this.api.agregarProfesor(this.textoProfesor().trim()).subscribe({
      next: (p) => this.abrirProfesor(p.id),
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  protected abrirProfesor(id: number): void {
    this.resena.set('');
    this.api.profesor(id).subscribe({ next: (p) => this.profesor.set(p), error: (e: unknown) => this.avisos.error(mensajeDeError(e)) });
  }

  protected resenar(evento: Event, id: number): void {
    evento.preventDefault();
    this.ocupado.set(true);
    this.api.resenarProfesor(id, { rating: this.calificacion(), difficulty: this.dificultad(), courseId: null, text: this.resena().trim() }).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.avisos.ok('Reseña publicada de forma anónima.');
        this.abrirProfesor(id);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos publicar la reseña.'));
      },
    });
  }

  protected reportar(objetivo: { tipo: 'MATERIAL' | 'REVIEW'; id: number }, motivo: MotivoAcademico): void {
    this.ocupado.set(true);
    this.api.reportarAcademico(objetivo.tipo, objetivo.id, motivo).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.reportando.set(null);
        this.avisos.ok('Gracias, revisaremos el reporte.');
        this.cargarMateriales();
        const p = this.profesor();
        if (p) this.abrirProfesor(p.id);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private cargarCursos(): void {
    this.api.cursosAcademicos('').subscribe({ next: (l) => this.cursos.set(l), error: () => this.cursos.set([]) });
  }

  private cargarMateriales(): void {
    this.api.materiales(this.cursoFiltro(), null).subscribe({
      next: (l) => this.materiales.set(l),
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }
}
