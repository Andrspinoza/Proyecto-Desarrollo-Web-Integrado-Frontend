import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Avisos } from '../../core/avisos.service';
import { ConexionApi, JuegoApi, MedioChatApi, MensajeApi, ReaccionApi } from '../../core/api.models';
import { avisoDeJuego } from '../../core/juegos';
import { aplicarReaccion, claveReaccion, unirMedios } from '../../core/chat-extras';
import { mensajeDeError } from '../../core/errores';
import { aplicarBorrado } from '../../core/mensajes-borrados';
import { PersonasService } from '../../core/personas.service';
import { TiempoReal } from '../../core/tiempo-real.service';
import { Avatar } from '../../ui/avatar';
import { ChatExtrasBarra } from '../../ui/chat-extras-barra';
import { ChatMedio } from '../../ui/chat-medio';
import { Juegos } from '../../ui/juegos';
import { Reacciones } from '../../ui/reacciones';
import { Funciones } from '../../core/funciones.service';
import { forkJoin } from 'rxjs';
import { PresenciaApi } from '../../core/api.models';

@Component({
  selector: 'app-mensajes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, Avatar, Juegos, ChatMedio, ChatExtrasBarra, Reacciones],
  template: `
    <div class="card overflow-hidden grid grid-cols-[minmax(0,1fr)] md:grid-cols-[300px_minmax(0,1fr)] h-[calc(100dvh-9.5rem)] lg:h-[calc(100dvh-8.5rem)] min-h-[420px]">
      <aside class="border-r border-line overflow-y-auto min-w-0" [class.hidden]="seleccionado() !== null" [class.md:block]="true">
        <h1 class="font-display text-xl font-bold m-0 p-4 border-b border-line">Mensajes</h1>
        @if (cargando()) { <p class="p-4 text-muted m-0">Cargando…</p> }
        @else if (contactos().length === 0) {
          <div class="p-6 text-center">
            <span class="icon text-brand !text-[36px]">chat_bubble</span>
            <p class="font-bold mt-2 mb-1">Aún no tienes conversaciones</p>
            <p class="text-sm text-muted m-0">Conecta con alguien para empezar a chatear.</p>
            <a routerLink="/conexiones" class="btn btn-ghost mt-4">Ver solicitudes</a>
          </div>
        } @else {
          <ul class="list-none p-0 m-0">
            @for (id of contactos(); track id) {
              <li>
                <button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-left bg-transparent border-0 cursor-pointer hover:bg-subtle" [class.bg-brand-soft]="seleccionado() === id" (click)="elegir(id)">
                  <span class="relative"><app-avatar [foto]="personas.de(id)?.photoUrl ?? null" [genero]="personas.de(id)?.profile?.gender ?? null" [nombre]="personas.nombre(id)" [tam]="46" />@if (presencias()[id]?.online) { <span class="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-white" aria-label="En línea"></span> }</span>
                  <span class="min-w-0"><span class="block font-bold truncate">{{ personas.nombre(id) }}</span><span class="block text-xs text-muted truncate">{{ personas.de(id)?.profile?.career }}</span></span>
                </button>
              </li>
            }
          </ul>
        }
      </aside>

      <section class="flex flex-col min-h-0 min-w-0 w-full" [class.hidden]="seleccionado() === null" [class.md:flex]="true">
        @if (seleccionado(); as id) {
          <header class="flex items-center gap-3 p-3 border-b border-line">
            <button type="button" class="md:hidden btn btn-ghost !min-h-10 !w-10 !px-0" aria-label="Volver a la lista" title="Volver a la lista" (click)="volver()"><span class="icon">arrow_back</span></button>
            <app-avatar [foto]="personas.de(id)?.photoUrl ?? null" [genero]="personas.de(id)?.profile?.gender ?? null" [nombre]="personas.nombre(id)" [tam]="40" />
            <span class="flex-1 min-w-0"><a [routerLink]="['/personas', id]" class="block font-bold text-ink no-underline truncate">{{ personas.nombre(id) }}</a>@if (etiquetaPresencia(id); as etiqueta) { <span class="text-xs text-muted">{{ etiqueta }}</span> }</span>
            @if (funciones.activa('games')) { <app-juegos #panelJuegos [otroId]="id" [nombre]="personas.de(id)?.firstName ?? 'tu conexión'" [foto]="personas.de(id)?.photoUrl ?? null" (cambio)="juegos.set($event)" /> }
            <a routerLink="/planes" class="btn btn-ghost !min-h-10" title="Proponer una salida o un plan de estudio"><span class="icon !text-[20px]">event</span><span class="hidden sm:inline">Proponer un plan</span></a>
          </header>

          <div #hilo class="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 space-y-2 bg-canvas" aria-live="polite">
            @if (cargandoConversacion()) {
              <p class="m-auto text-muted">Cargando…</p>
            } @else if (mensajes().length === 0 && medios().length === 0) {
              <div class="text-center py-8">
                <p class="font-bold m-0">Rompe el hielo con {{ personas.de(id)?.firstName }}</p>
                <div class="flex flex-wrap gap-2 justify-center mt-3">
                  @for (s of sugerencias; track s) { <button type="button" class="chip chip-on cursor-pointer !min-h-9" (click)="texto.set(s)">{{ s }}</button> }
                </div>
              </div>
            }
            @for (item of linea(); track item.clave) {
              @if (item.mensaje; as m) {
                @if (m.deleted) {
                <div class="flex" [class.justify-end]="m.senderId === auth.yo()?.id">
                  <div class="max-w-[82%] px-3.5 py-2 rounded-2xl text-sm italic text-muted border border-dashed border-line"><span class="icon !text-[16px] align-middle">block</span> Se eliminó un mensaje</div>
                </div>
                } @else {
                <div class="flex items-center gap-1 group" [class.justify-end]="m.senderId === auth.yo()?.id">
                  @if (m.senderId === auth.yo()?.id && funciones.activa('message-deletion')) {
                    <button type="button" class="h-8 w-8 grid place-items-center rounded-full bg-transparent border-0 text-muted cursor-pointer opacity-60 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100" title="Eliminar mensaje" aria-label="Eliminar mensaje" (click)="borrar(m)"><span class="icon !text-[18px]">delete</span></button>
                  }
                  <div class="max-w-[82%] px-3.5 py-2 rounded-2xl text-[15px] leading-snug break-words" [class.bg-brand]="m.senderId === auth.yo()?.id" [class.text-white]="m.senderId === auth.yo()?.id" [class.rounded-br-md]="m.senderId === auth.yo()?.id" [class.bg-surface]="m.senderId !== auth.yo()?.id" [class.border]="m.senderId !== auth.yo()?.id" [class.border-line]="m.senderId !== auth.yo()?.id" [class.rounded-bl-md]="m.senderId !== auth.yo()?.id">
                      {{ m.content }}<span class="block text-[10px] mt-0.5 opacity-70 text-right">{{ m.sentAt | date: 'h:mm a' }}</span>
                    </div>
                </div>
                }
                @if (!m.deleted && funciones.activa('chat-extras')) {
                  <div class="flex -mt-1" [class.justify-end]="m.senderId === auth.yo()?.id"><app-reacciones objetivo="MESSAGE" [idObjetivo]="m.id" [lista]="reaccionesDe('MESSAGE', m.id)" [yo]="auth.yo()?.id ?? 0" (cambio)="reaccionCambiada($event)" /></div>
                }
              } @else if (item.juego; as g) {
                <div class="flex justify-center">
                  <button type="button" class="chip cursor-pointer !min-h-8 text-xs" [class.chip-on]="g.status === 'ACTIVE' && g.turnPlayerId === auth.yo()?.id" (click)="abrirJuego(g)"><span class="icon !text-[16px]">sports_esports</span> {{ aviso(g, id) }}</button>
                </div>
              } @else if (item.medio; as x) {
                <app-chat-medio [medio]="x" [reacciones]="reaccionesDe('MEDIA', x.id)" [yo]="auth.yo()?.id ?? 0" (cambio)="reaccionCambiada($event)" (actualizado)="medioActualizado($event)" />
              }
            }
          </div>

          @if (funciones.activa('chat-extras')) { <app-chat-extras-barra [otroId]="id" (enviado)="medioNuevo($event)" /> }
          <form class="flex gap-2 p-3 border-t border-line bg-surface min-w-0" (submit)="enviar($event)">
            <input class="field flex-1 min-w-0" name="mensaje" maxlength="1000" autocomplete="off" placeholder="Escribe un mensaje…" aria-label="Mensaje" [value]="texto()" (input)="texto.set($any($event.target).value)" />
            <button type="submit" class="btn btn-primary !min-w-12 !px-3" [disabled]="enviando() || !texto().trim()" aria-label="Enviar" title="Enviar"><span class="icon icon-fill">send</span></button>
          </form>
        } @else {
          <div class="hidden md:grid place-items-center h-full text-center text-muted p-6">
            <div><span class="icon text-brand !text-[44px]">forum</span><p class="font-display text-lg font-bold text-ink mt-2 mb-1">Elige una conversación</p><p class="m-0">Tus conexiones aparecen a la izquierda.</p></div>
          </div>
        }
      </section>
    </div>
  `,
})
export class Mensajes implements OnInit {
  protected readonly personas = inject(PersonasService);
  protected readonly auth = inject(AuthService);
  protected readonly funciones = inject(Funciones);
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  private readonly tiempoReal = inject(TiempoReal);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destruir = inject(DestroyRef);
  private readonly hilo = viewChild<ElementRef<HTMLElement>>('hilo');

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly cargandoConversacion = signal(false);
  protected readonly contactos = signal<number[]>([]);
  protected readonly presencias = signal<Record<number, PresenciaApi>>({});
  protected readonly seleccionado = signal<number | null>(null);
  protected readonly mensajes = signal<MensajeApi[]>([]);
  protected readonly texto = signal('');
  protected readonly medios = signal<MedioChatApi[]>([]);
  protected readonly juegos = signal<JuegoApi[]>([]);
  private readonly juegosRef = viewChild<Juegos>('panelJuegos');
  protected readonly reacciones = signal<Record<string, ReaccionApi[]>>({});
  protected readonly linea = computed(() => {
    const items = [
      ...this.mensajes().map((m) => ({ clave: 'm' + m.id, tiempo: m.sentAt, mensaje: m, medio: null as MedioChatApi | null, juego: null as JuegoApi | null })),
      ...this.medios().map((x) => ({ clave: 'x' + x.id, tiempo: x.createdAt, mensaje: null as MensajeApi | null, medio: x, juego: null as JuegoApi | null })),
      ...this.juegos().map((g) => ({ clave: 'g' + g.id, tiempo: g.updatedAt, mensaje: null as MensajeApi | null, medio: null as MedioChatApi | null, juego: g })),
    ];
    return items.sort((a, b) => a.tiempo.localeCompare(b.tiempo));
  });
  protected readonly sugerencias = ['¡Hola! ¿Qué tal tu día?', '¿Tomamos un café después de clases?', '¿Qué plan te gustaría hacer esta semana?'];
  protected readonly nombreSeleccionado = computed(() => (this.seleccionado() === null ? '' : this.personas.nombre(this.seleccionado() as number)));

  constructor() {
    effect(() => {
      this.mensajes();
      queueMicrotask(() => {
        const el = this.hilo()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
  }

  ngOnInit(): void {
    const actualizarPresencia = () => { if (document.visibilityState === 'visible') this.cargarPresencias(); };
    const timer = setInterval(actualizarPresencia, 60_000);
    document.addEventListener('visibilitychange', actualizarPresencia);
    this.destruir.onDestroy(() => { clearInterval(timer); document.removeEventListener('visibilitychange', actualizarPresencia); });
    this.api.conexiones().subscribe({
      next: (lista: ConexionApi[]) => {
        const yo = this.auth.yo()?.id;
        const ids = lista.filter((c) => c.status === 'ACCEPTED').map((c) => (c.requesterId === yo ? c.recipientId : c.requesterId));
        this.contactos.set(ids);
        this.cargarPresencias();
        this.personas.cargar(ids).subscribe(() => {
          this.cargando.set(false);
          const con = Number(this.ruta.snapshot.queryParamMap.get('con'));
          if (con && ids.includes(con)) this.elegir(con);
        });
      },
      error: (e: unknown) => {
        this.cargando.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
    this.tiempoReal.chatExtras.pipe(takeUntilDestroyed(this.destruir)).subscribe((evento) => {
      if (evento.type === 'MEDIA' && evento.media && (evento.media.senderId === this.seleccionado() || evento.media.recipientId === this.seleccionado())) {
        this.medios.update((lista) => unirMedios(lista, evento.media as MedioChatApi));
      }
      if (evento.type === 'REACTION' && evento.reaction) this.reacciones.update((actual) => aplicarReaccion(actual, evento.reaction as ReaccionApi));
    });
    this.tiempoReal.borrados.pipe(takeUntilDestroyed(this.destruir)).subscribe((b) => this.mensajes.update((lista) => aplicarBorrado(lista, b)));
    this.tiempoReal.mensajes.pipe(takeUntilDestroyed(this.destruir)).subscribe((m) => {
      if (m.senderId === this.seleccionado()) this.mensajes.update((lista) => (lista.some((x) => x.id === m.id) ? lista : [...lista, m]));
    });
  }

  protected etiquetaPresencia(id: number): string {
    const presencia = this.presencias()[id];
    if (!presencia) return '';
    if (presencia.online) return 'En línea';
    if (!presencia.lastSeenAt) return 'Sin actividad reciente';
    const minutos = Math.max(1, Math.floor((Date.now() - new Date(presencia.lastSeenAt).getTime()) / 60_000));
    return minutos < 60 ? `Activo hace ${minutos} min` : 'Sin actividad reciente';
  }

  private cargarPresencias(): void {
    const ids = this.contactos();
    if (!ids.length) { this.presencias.set({}); return; }
    const lotes = [];
    for (let i = 0; i < ids.length; i += 50) lotes.push(this.api.presencias(ids.slice(i, i + 50)));
    forkJoin(lotes).pipe(takeUntilDestroyed(this.destruir)).subscribe({
      next: (listas) => this.presencias.set(Object.fromEntries(listas.flat().map((p) => [p.studentId, p]))),
      error: () => this.presencias.set({}),
    });
  }

  protected aviso(g: JuegoApi, otro: number): string {
    return avisoDeJuego(g, this.auth.yo()?.id ?? 0, this.personas.de(otro)?.firstName ?? 'tu conexión');
  }

  protected abrirJuego(g: JuegoApi): void {
    this.juegosRef()?.abrir(g);
  }

  protected reaccionesDe(objetivo: 'MESSAGE' | 'MEDIA', id: number): ReaccionApi[] {
    return this.reacciones()[claveReaccion(objetivo, id)] ?? [];
  }

  protected reaccionCambiada(reaccion: ReaccionApi): void {
    this.reacciones.update((actual) => aplicarReaccion(actual, reaccion));
  }

  protected medioNuevo(medio: MedioChatApi): void {
    this.medios.update((lista) => unirMedios(lista, medio));
  }

  protected medioActualizado(medio: MedioChatApi): void {
    this.medios.update((lista) => unirMedios(lista, medio));
  }

  private cargarExtras(id: number): void {
    if (!this.funciones.activa('chat-extras')) return;
    this.api.mediosDeChat(id).subscribe({
      next: (lista) => {
        this.medios.set(lista);
        this.cargarReacciones('MEDIA', lista.map((x) => x.id));
      },
      error: () => this.medios.set([]),
    });
  }

  private cargarReacciones(objetivo: 'MESSAGE' | 'MEDIA', ids: number[]): void {
    if (ids.length === 0) return;
    this.api.reacciones(objetivo, ids).subscribe({
      next: (lista) => this.reacciones.update((actual) => lista.reduce((acc, r) => aplicarReaccion(acc, r), actual)),
      error: () => undefined,
    });
  }

  protected elegir(id: number): void {
    this.seleccionado.set(id);
    this.mensajes.set([]);
    this.medios.set([]);
    this.juegos.set([]);
    this.reacciones.set({});
    this.cargarExtras(id);
    this.cargandoConversacion.set(true);
    this.personas.cargar([id]).subscribe();
    this.api.conversacion(id).subscribe({
      next: (lista) => {
        if (this.seleccionado() !== id) return;
        this.mensajes.set(lista);
        this.cargandoConversacion.set(false);
        this.cargarReacciones('MESSAGE', lista.map((m) => m.id));
      },
      error: (e: unknown) => {
        this.cargandoConversacion.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }

  protected borrar(m: MensajeApi): void {
    if (!confirm('¿Eliminar este mensaje? En el plan gratis quedará «Se eliminó un mensaje»; con Premium se borra sin dejar rastro.')) return;
    const id = this.seleccionado();
    this.api.borrarMensaje(m.id).subscribe({
      next: () => {
        if (id === null) return;
        this.api.conversacion(id).subscribe({ next: (lista) => {
            if (this.seleccionado() === id) this.mensajes.set(lista);
          }, error: () => undefined });
      },
      error: (e: unknown) => this.avisos.error(mensajeDeError(e, 'No pudimos eliminar el mensaje.')),
    });
  }

  protected volver(): void {
    this.seleccionado.set(null);
    void this.router.navigate([], { queryParams: {} });
  }

  protected enviar(evento: Event): void {
    evento.preventDefault();
    const id = this.seleccionado();
    const contenido = this.texto().trim();
    if (id === null || !contenido) return;
    this.enviando.set(true);
    this.api.enviarMensaje(id, contenido).subscribe({
      next: (m) => {
        this.enviando.set(false);
        this.texto.set('');
        this.mensajes.update((lista) => [...lista, m]);
      },
      error: (e: unknown) => {
        this.enviando.set(false);
        this.avisos.error(mensajeDeError(e, 'No pudimos enviar el mensaje.'));
      },
    });
  }
}
