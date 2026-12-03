import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Avisos } from '../../core/avisos.service';
import { ComunidadApi, MensajeComunidadApi, MiembroComunidadApi, PublicacionApi } from '../../core/api.models';
import { mensajeDeError } from '../../core/errores';
import { PersonasService } from '../../core/personas.service';
import { TiempoReal } from '../../core/tiempo-real.service';
import { Avatar } from '../../ui/avatar';

type Pestana = 'publicaciones' | 'chat' | 'miembros';

export function agregarMensaje(lista: MensajeComunidadApi[], nuevo: MensajeComunidadApi): MensajeComunidadApi[] {
  if (lista.some((m) => m.id === nuevo.id)) return lista;
  return [...lista, nuevo].sort((a, b) => a.sentAt.localeCompare(b.sentAt) || a.id - b.id);
}

@Component({
  selector: 'app-comunidad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, Avatar],
  template: `
    <div class="max-w-3xl mx-auto">
      <a routerLink="/comunidades" class="inline-flex items-center gap-1 text-sm font-bold text-muted no-underline mb-3"><span class="icon !text-[18px]">arrow_back</span> Comunidades</a>

      @if (cargando()) { <div class="card p-10 text-center text-muted">Cargando comunidad…</div> }
      @else if (!comunidad()) { <div class="card p-10 text-center text-muted">No encontramos esta comunidad.</div> }
      @else if (comunidad(); as c) {
        <header class="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <span class="w-14 h-14 rounded-2xl bg-brand-soft text-brand grid place-items-center shrink-0"><span class="icon icon-fill !text-[30px]">diversity_3</span></span>
          <div class="min-w-0 flex-1">
            <h1 class="font-display font-extrabold text-2xl sm:text-3xl m-0 leading-tight break-words">{{ c.name }}</h1>
            <p class="text-sm text-muted m-0 mt-1">{{ miembros().length || c.memberCount }} {{ (miembros().length || c.memberCount) === 1 ? 'miembro' : 'miembros' }}</p>
            @if (c.description) { <p class="text-muted mt-2 mb-0 leading-relaxed">{{ c.description }}</p> }
          </div>
          @if (soyMiembro()) {
            <button type="button" class="btn btn-ghost shrink-0" [disabled]="ocupado()" (click)="salir(c)"><span class="icon">logout</span>Salir</button>
          } @else {
            <button type="button" class="btn btn-primary shrink-0" [disabled]="ocupado()" (click)="unirse(c)"><span class="icon">group_add</span>Unirme</button>
          }
        </header>

        @if (!soyMiembro()) {
          <div class="card p-8 mt-4 text-center">
            <span class="icon text-brand !text-[40px]">lock</span>
            <p class="font-display text-lg font-bold mt-2 mb-1">Únete para participar</p>
            <p class="text-muted m-0">Las publicaciones, el chat y la lista de miembros son solo para quienes forman parte de la comunidad.</p>
          </div>
        } @else {
          <div class="flex gap-1 p-1 mt-4 rounded-xl bg-subtle" role="tablist" aria-label="Secciones de la comunidad">
            @for (p of pestanas; track p.id) {
              <button type="button" role="tab" class="flex-1 btn !min-h-10 !rounded-lg" [class.btn-primary]="pestana() === p.id" [class.btn-ghost]="pestana() !== p.id"
                [attr.aria-selected]="pestana() === p.id" (click)="cambiar(p.id)">
                <span class="icon !text-[20px]">{{ p.icono }}</span><span>{{ p.texto }}</span>
              </button>
            }
          </div>

          @switch (pestana()) {
            @case ('publicaciones') {
              <form class="card p-4 mt-4" (submit)="publicar($event, c)">
                <label class="label" for="publicacion">Comparte algo con la comunidad</label>
                <textarea id="publicacion" class="field" rows="3" maxlength="1000" placeholder="Un evento, una pregunta, un dato útil…" [value]="texto()" (input)="texto.set($any($event.target).value)"></textarea>
                <div class="flex items-center justify-between mt-2">
                  <span class="text-xs text-muted">{{ texto().length }}/1000</span>
                  <button type="submit" class="btn btn-primary" [disabled]="ocupado() || !texto().trim()"><span class="icon">send</span>Publicar</button>
                </div>
              </form>
              @if (posts().length === 0) {
                <div class="card p-8 mt-4 text-center text-muted">Aún no hay publicaciones. Sé quien rompa el hielo.</div>
              }
              <ul class="list-none p-0 m-0 mt-4 space-y-3">
                @for (p of posts(); track p.id) {
                  <li class="card p-4">
                    <div class="flex items-center gap-3">
                      <a [routerLink]="enlace(p.authorId)" class="shrink-0"><app-avatar [foto]="foto(p.authorId)" [genero]="genero(p.authorId)" [nombre]="nombre(p.authorId)" [tam]="40" /></a>
                      <div class="min-w-0">
                        <a [routerLink]="enlace(p.authorId)" class="font-bold text-ink no-underline">{{ nombre(p.authorId) }}</a>
                        <p class="m-0 text-xs text-muted">{{ p.createdAt | date: "d MMM, h:mm a" }}</p>
                      </div>
                    </div>
                    <p class="m-0 mt-3 leading-relaxed whitespace-pre-line break-words">{{ p.content }}</p>
                  </li>
                }
              </ul>
            }
            @case ('chat') {
              <section class="card mt-4 flex flex-col h-[65dvh] min-h-[420px]" aria-label="Chat de la comunidad">
                <div #historial class="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
                  @if (chat().length === 0) { <p class="text-center text-muted m-0 py-10">Todavía no hay mensajes. ¡Saluda a la comunidad!</p> }
                  @for (m of chat(); track m.id) {
                    @if (m.authorId === yo()) {
                      <div class="flex justify-end">
                        <div class="max-w-[80%] rounded-2xl rounded-br-md bg-brand text-white px-3.5 py-2">
                          <p class="m-0 whitespace-pre-line break-words">{{ m.content }}</p>
                          <p class="m-0 mt-0.5 text-[11px] text-white/80 text-right">{{ m.sentAt | date: "h:mm a" }}</p>
                        </div>
                      </div>
                    } @else {
                      <div class="flex items-end gap-2">
                        <a [routerLink]="enlace(m.authorId)" class="shrink-0"><app-avatar [foto]="foto(m.authorId)" [genero]="genero(m.authorId)" [nombre]="nombre(m.authorId)" [tam]="30" /></a>
                        <div class="max-w-[80%] rounded-2xl rounded-bl-md bg-subtle px-3.5 py-2">
                          <p class="m-0 text-xs font-bold text-brand">{{ nombre(m.authorId) }}</p>
                          <p class="m-0 whitespace-pre-line break-words">{{ m.content }}</p>
                          <p class="m-0 mt-0.5 text-[11px] text-muted">{{ m.sentAt | date: "h:mm a" }}</p>
                        </div>
                      </div>
                    }
                  }
                </div>
                <form class="flex gap-2 p-3 border-t border-line" (submit)="enviar($event, c)">
                  <input class="field flex-1" maxlength="500" placeholder="Escribe a toda la comunidad…" aria-label="Mensaje para la comunidad" autocomplete="off" [value]="mensaje()" (input)="mensaje.set($any($event.target).value)" />
                  <button type="submit" class="btn btn-primary !px-4" aria-label="Enviar" title="Enviar" [disabled]="enviando() || !mensaje().trim()"><span class="icon">send</span></button>
                </form>
              </section>
            }
            @case ('miembros') {
              <ul class="card list-none p-2 m-0 mt-4 divide-y divide-line">
                @for (m of miembros(); track m.studentId) {
                  <li>
                    <a [routerLink]="enlace(m.studentId)" class="flex items-center gap-3 p-2.5 rounded-xl no-underline text-ink hover:bg-subtle">
                      <app-avatar [foto]="foto(m.studentId)" [genero]="genero(m.studentId)" [nombre]="nombre(m.studentId)" [tam]="44" />
                      <span class="flex-1 min-w-0">
                        <span class="block font-bold truncate">{{ nombre(m.studentId) }}</span>
                        <span class="block text-xs text-muted">Desde {{ m.joinedAt | date: "d MMM y" }}</span>
                      </span>
                      @if (m.role === 'ADMIN') { <span class="chip chip-on">Admin</span> }
                    </a>
                  </li>
                }
              </ul>
            }
          }
        }
      }
    </div>
  `,
})
export class Comunidad implements OnInit {
  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(Avisos);
  private readonly personas = inject(PersonasService);
  private readonly tiempoReal = inject(TiempoReal);
  private readonly destruir = inject(DestroyRef);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  private readonly historial = viewChild<ElementRef<HTMLElement>>('historial');

  protected readonly pestanas: { id: Pestana; texto: string; icono: string }[] = [
    { id: 'publicaciones', texto: 'Publicaciones', icono: 'article' },
    { id: 'chat', texto: 'Chat', icono: 'forum' },
    { id: 'miembros', texto: 'Miembros', icono: 'group' },
  ];

  protected readonly cargando = signal(true);
  protected readonly ocupado = signal(false);
  protected readonly enviando = signal(false);
  protected readonly comunidad = signal<ComunidadApi | null>(null);
  protected readonly miembros = signal<MiembroComunidadApi[]>([]);
  protected readonly posts = signal<PublicacionApi[]>([]);
  protected readonly chat = signal<MensajeComunidadApi[]>([]);
  protected readonly pestana = signal<Pestana>('publicaciones');
  protected readonly texto = signal('');
  protected readonly mensaje = signal('');
  protected readonly yo = computed(() => this.auth.yo()?.id ?? null);
  protected readonly soyMiembro = computed(() => this.miembros().some((m) => m.studentId === this.yo()));

  ngOnInit(): void {
    this.tiempoReal.mensajesComunidad.pipe(takeUntilDestroyed(this.destruir)).subscribe((m) => {
      if (m.communityId !== this.id) return;
      this.chat.update((lista) => agregarMensaje(lista, m));
      this.personas.cargar([m.authorId]).subscribe();
      this.bajarAlFinal();
    });
    this.cargar();
  }

  protected enlace(id: number): string {
    return id === this.yo() ? '/perfil' : `/personas/${id}`;
  }

  protected nombre(id: number): string {
    return id === this.yo() ? 'Tú' : this.personas.nombre(id);
  }

  protected foto(id: number): string | null {
    return this.personas.de(id)?.photoUrl ?? null;
  }

  protected genero(id: number) {
    return this.personas.de(id)?.profile?.gender ?? null;
  }

  protected cambiar(p: Pestana): void {
    this.pestana.set(p);
    if (p === 'chat') this.cargarChat();
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({ comunidad: this.api.comunidad(this.id), miembros: this.api.miembrosComunidad(this.id) }).subscribe({
      next: ({ comunidad, miembros }) => {
        this.comunidad.set(comunidad);
        this.miembros.set(miembros);
        this.cargando.set(false);
        this.personas.cargar(miembros.map((m) => m.studentId)).subscribe();
        if (this.soyMiembro()) this.cargarPublicaciones();
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  private cargarPublicaciones(): void {
    this.api.publicaciones(this.id).subscribe({
      next: (lista) => {
        this.posts.set(lista);
        this.personas.cargar(lista.map((p) => p.authorId)).subscribe();
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  private cargarChat(): void {
    this.api.chatComunidad(this.id).subscribe({
      next: (lista) => {
        this.chat.set(lista.reduce(agregarMensaje, [] as MensajeComunidadApi[]));
        this.personas.cargar(lista.map((m) => m.authorId)).subscribe();
        this.bajarAlFinal();
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e)),
    });
  }

  private bajarAlFinal(): void {
    setTimeout(() => {
      const caja = this.historial()?.nativeElement;
      if (caja) caja.scrollTop = caja.scrollHeight;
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
        this.posts.set([]);
        this.chat.set([]);
        this.pestana.set('publicaciones');
        this.cargar();
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected publicar(evento: Event, c: ComunidadApi): void {
    evento.preventDefault();
    const contenido = this.texto().trim();
    if (!contenido) return;
    this.ocupado.set(true);
    this.api.publicar(c.id, contenido).subscribe({
      next: (nueva) => {
        this.ocupado.set(false);
        this.texto.set('');
        this.posts.update((lista) => [nueva, ...lista]);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected enviar(evento: Event, c: ComunidadApi): void {
    evento.preventDefault();
    const contenido = this.mensaje().trim();
    if (!contenido) return;
    this.enviando.set(true);
    this.api.enviarChatComunidad(c.id, contenido).subscribe({
      next: (nuevo) => {
        this.enviando.set(false);
        this.mensaje.set('');
        this.chat.update((lista) => agregarMensaje(lista, nuevo));
        this.bajarAlFinal();
      },
      error: (e: unknown) => {
        this.enviando.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }
}
