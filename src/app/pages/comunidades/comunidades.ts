import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, catchError, map } from 'rxjs';
import { Api } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Avisos } from '../../core/avisos.service';
import { ComunidadApi } from '../../core/api.models';
import { mensajeDeError } from '../../core/errores';
import { Modal } from '../../ui/modal';

@Component({
  selector: 'app-comunidades',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Modal],
  template: `
    <div class="max-w-4xl mx-auto">
      <div class="flex items-start justify-between gap-3 mb-5">
        <div>
          <h1 class="font-display font-extrabold text-3xl m-0">Comunidades</h1>
          <p class="text-muted mt-1 mb-0">Grupos permanentes por interés dentro de tu universidad.</p>
        </div>
        <button type="button" class="btn btn-primary shrink-0" (click)="creando.set(true)"><span class="icon">add</span><span class="hidden sm:inline">Crear comunidad</span></button>
      </div>

      @if (cargando()) { <div class="card p-8 text-center text-muted">Cargando…</div> }
      @else if (lista().length === 0) {
        <div class="card p-8 text-center"><span class="icon text-brand !text-[40px]">diversity_3</span><p class="font-display text-lg font-bold mt-2 mb-1">Aún no hay comunidades</p><p class="text-muted m-0">Crea la primera: vóley, gaming, música, estudio…</p></div>
      } @else {
        <ul class="list-none p-0 m-0 grid sm:grid-cols-2 gap-4">
          @for (c of lista(); track c.id) {
            <li class="card p-4 flex flex-col rise">
              <div class="flex items-start gap-3">
                <span class="w-12 h-12 rounded-xl bg-brand-soft text-brand grid place-items-center shrink-0"><span class="icon icon-fill">diversity_3</span></span>
                <div class="min-w-0"><h2 class="font-display text-lg font-bold m-0 leading-snug"><a [routerLink]="['/comunidades', c.id]" class="text-ink no-underline hover:text-brand">{{ c.name }}</a></h2><p class="text-xs text-muted m-0">{{ c.memberCount }} {{ c.memberCount === 1 ? 'miembro' : 'miembros' }}</p></div>
              </div>
              @if (c.description) { <p class="text-sm text-muted mt-3 mb-0 leading-relaxed">{{ c.description }}</p> }
              <div class="flex gap-2 mt-4 pt-3 border-t border-line mt-auto">
                @if (esMiembro(c.id)) {
                  <a [routerLink]="['/comunidades', c.id]" class="btn btn-primary flex-1 !min-h-10">Entrar</a>
                  <button type="button" class="btn btn-ghost !min-h-10" [disabled]="ocupado()" (click)="salir(c)">Salir</button>
                } @else {
                  <a [routerLink]="['/comunidades', c.id]" class="btn btn-ghost !min-h-10">Ver</a>
                  <button type="button" class="btn btn-primary flex-1 !min-h-10" [disabled]="ocupado()" (click)="unirse(c)">Unirme</button>
                }
              </div>
            </li>
          }
        </ul>
      }
    </div>

    @if (creando()) {
      <app-modal titulo="Crear comunidad" (cerrar)="creando.set(false)">
        <form class="space-y-4" (submit)="crear($event)">
          <div><label class="label" for="nombre">Nombre</label><input id="nombre" class="field" maxlength="80" placeholder="Ej. Vóley UTP" [value]="nombre()" (input)="nombre.set($any($event.target).value)" /></div>
          <div><label class="label" for="descripcion">Descripción</label><textarea id="descripcion" class="field" maxlength="300" [value]="descripcion()" (input)="descripcion.set($any($event.target).value)"></textarea></div>
          <button type="submit" class="btn btn-primary w-full !min-h-12" [disabled]="ocupado() || nombre().trim().length < 3">Crear comunidad</button>
        </form>
      </app-modal>
    }
  `,
})
export class Comunidades implements OnInit {
  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(Avisos);

  protected readonly cargando = signal(true);
  protected readonly ocupado = signal(false);
  protected readonly lista = signal<ComunidadApi[]>([]);
  protected readonly miembro = signal<ReadonlySet<number>>(new Set());
  protected readonly creando = signal(false);
  protected readonly nombre = signal('');
  protected readonly descripcion = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  protected esMiembro(id: number): boolean {
    return this.miembro().has(id);
  }

  private cargar(): void {
    this.api.comunidades().subscribe({
      next: (lista) => {
        this.lista.set(lista);
        const yo = this.auth.yo()?.id;
        if (lista.length === 0) return this.cargando.set(false);
        forkJoin(lista.map((c) => this.api.publicaciones(c.id).pipe(map(() => c.id), catchError(() => of(null))))).subscribe((ids) => {
          this.miembro.set(new Set(ids.filter((x): x is number => x !== null)));
          this.cargando.set(false);
        });
        void yo;
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected unirse(c: ComunidadApi): void {
    this.ocupado.set(true);
    this.api.unirseComunidad(c.id).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.avisos.ok(`Te uniste a ${c.name}.`);
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected salir(c: ComunidadApi): void {
    this.ocupado.set(true);
    this.api.salirComunidad(c.id).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.avisos.ok(`Saliste de ${c.name}.`);
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected crear(evento: Event): void {
    evento.preventDefault();
    this.ocupado.set(true);
    this.api.crearComunidad(this.nombre().trim(), this.descripcion().trim()).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.creando.set(false);
        this.nombre.set('');
        this.descripcion.set('');
        this.avisos.ok('Comunidad creada.');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }
}
