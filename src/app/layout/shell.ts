import { ChangeDetectionStrategy, Component, DestroyRef, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ResumenEstudiante } from '../core/api.models';
import { Api } from '../core/api.service';
import { Avisos } from '../core/avisos.service';
import { AuthService } from '../core/auth.service';
import { PersonasService } from '../core/personas.service';
import { Funciones } from '../core/funciones.service';
import { CuentaService } from '../core/cuenta.service';
import { fechaEliminacion } from '../ui/eliminar-cuenta';
import { errorDeNacimiento } from '../core/perfil-estado';
import { Momentos } from '../core/momentos';
import { TiempoReal } from '../core/tiempo-real.service';
import { PresenciaService } from '../core/presencia.service';
import { Avatar } from '../ui/avatar';
import { UniBadge } from '../ui/uni-badge';
import { TemaToggle } from '../ui/tema-toggle';
import { Logo } from '../ui/logo';
import { RecientesBusqueda } from '../ui/recientes-busqueda';
import { Pie } from '../ui/pie';
import { PedirTour, Tour } from '../ui/tour';
import { BusquedasRecientes } from '../core/busquedas-recientes';

interface Enlace {
  ruta: string;
  texto: string;
  icono: string;
}

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Avatar, UniBadge, TemaToggle, Logo, RecientesBusqueda, Pie, Tour],
  template: `
    <header class="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-md border-b border-line">
      <div class="h-14 lg:h-16 max-w-[1200px] 2xl:max-w-[1560px] mx-auto px-3 lg:px-6 flex items-center gap-2 lg:gap-6 2xl:gap-4">
        <button type="button" class="lg:hidden btn btn-ghost !min-h-10 !w-10 !px-0" aria-label="Abrir menú" title="Abrir menú" [attr.aria-expanded]="menuAbierto()" (click)="menuAbierto.set(true)">
          <span class="icon">menu</span>
        </button>
        <a routerLink="/descubrir" class="flex items-center gap-2 no-underline text-brand font-display font-bold text-xl shrink-0">
          <app-logo class="h-8 w-8" />
          <span>¿Qué sale?</span>
        </a>

        <form class="hidden md:flex flex-1 min-w-[240px] max-w-md 2xl:min-w-[200px] 2xl:max-w-xs relative" role="search" (submit)="buscar($event)">
          <span class="icon absolute left-3 top-1/2 -translate-y-1/2 text-muted !text-[20px]">search</span>
          <input name="q" type="search" class="field !min-h-10 !pl-10 !rounded-full !bg-subtle !border-transparent" placeholder="Buscar estudiantes" [value]="texto()" (input)="alEscribir($any($event.target).value)" (focus)="recientes.cargar(); sugerenciasAbiertas.set(true)" (blur)="cerrarSugerencias()" autocomplete="off" aria-label="Buscar estudiantes" />
          @if (sugerenciasAbiertas() && sugerencias().length > 0) {
            <ul class="absolute top-full left-0 right-0 mt-2 list-none p-1 m-0 card shadow-lg z-50">
              @for (r of sugerencias(); track r.id) {
                <li>
                  <a [routerLink]="['/personas', r.id]" (mousedown)="$event.preventDefault()" (click)="elegirSugerencia(r)" class="flex items-center gap-3 px-3 py-2 rounded-xl no-underline text-ink hover:bg-subtle">
                    <app-avatar [foto]="personas.de(r.id)?.photoUrl ?? null" [genero]="personas.de(r.id)?.profile?.gender ?? null" [nombre]="r.firstName" [tam]="32" />
                    <span class="font-bold truncate">{{ r.firstName }} {{ r.lastName }}</span>
                  </a>
                </li>
              }
              <li><button type="submit" class="w-full text-left px-3 py-2 rounded-xl border-0 bg-transparent text-brand font-bold cursor-pointer hover:bg-subtle" (mousedown)="$event.preventDefault()">Ver todos los resultados</button></li>
            </ul>
          } @else if (sugerenciasAbiertas() && texto().trim().length < 2 && recientes.lista().length > 0) {
            <div class="absolute top-full left-0 right-0 mt-2 p-1 card shadow-lg z-50" (mousedown)="$event.preventDefault()">
              <app-recientes-busqueda (elegido)="cerrarRecientes()" />
            </div>
          }
        </form>

        <nav class="hidden lg:flex items-center gap-0.5 ml-auto shrink-0" aria-label="Principal">
          @for (e of enlacesVisibles(); track e.ruta) {
            <a [routerLink]="e.ruta" routerLinkActive="!text-brand !bg-brand-soft" [attr.aria-label]="e.texto" [title]="e.texto" class="relative flex flex-col items-center justify-center min-w-11 h-10 2xl:h-14 2xl:min-w-16 px-1.5 rounded-full 2xl:rounded-xl text-muted no-underline hover:bg-subtle">
              <span class="icon !text-[22px]">{{ e.icono }}</span>
              <span class="hidden 2xl:block text-[11px] font-bold leading-tight mt-0.5">{{ e.texto }}</span>
              @if (e.ruta === '/conexiones' && pendientes() > 0) { <span class="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] flex items-center justify-center">{{ pendientes() }}</span> }
              @if (e.ruta === '/mensajes' && sinLeer() > 0) { <span class="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] flex items-center justify-center">{{ sinLeer() }}</span> }
            </a>
          }
        </nav>

        <div class="flex items-center gap-1 lg:gap-2 ml-auto lg:ml-0">
          <button type="button" class="md:hidden btn btn-ghost !min-h-10 !w-10 !px-0" aria-label="Buscar estudiantes" title="Buscar estudiantes" [attr.aria-expanded]="busquedaMovil()" (click)="alternarBusquedaMovil()">
            <span class="icon">{{ busquedaMovil() ? 'close' : 'search' }}</span>
          </button>
          <app-tema-toggle />
          <a routerLink="/premium" routerLinkActive="!text-brand" class="hidden lg:flex items-center gap-1 px-3 h-10 rounded-full text-sm font-bold text-brand bg-brand-soft no-underline"><span class="icon icon-fill !text-[20px]">workspace_premium</span>Premium</a>
          <a routerLink="/notificaciones" class="relative btn btn-ghost !min-h-10 !w-10 !px-0" aria-label="Notificaciones" title="Notificaciones">
            <span class="icon">notifications</span>
            @if (avisosSinLeer() > 0) { <span class="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] flex items-center justify-center">{{ avisosSinLeer() }}</span> }
          </a>
          <a routerLink="/perfil" class="hidden lg:flex items-center gap-2 no-underline rounded-full pl-1 pr-3 h-11 hover:bg-subtle" aria-label="Mi perfil" title="Mi perfil">
            <app-avatar [foto]="auth.yo()?.photoUrl ?? null" [genero]="auth.yo()?.profile?.gender ?? null" [nombre]="auth.nombre()" [tam]="36" />
            <span class="text-sm font-bold text-ink">{{ auth.nombre() }}</span>
          </a>
        </div>
      </div>
      @if (busquedaMovil()) {
        <form class="md:hidden relative px-3 pb-3" role="search" (submit)="buscar($event)">
          <span class="icon absolute left-6 top-[calc(50%-6px)] -translate-y-1/2 text-muted !text-[20px]">search</span>
          <input name="qm" type="search" class="field !min-h-11 !pl-10 !rounded-full !bg-subtle !border-transparent" placeholder="Buscar estudiantes" [value]="texto()" (input)="alEscribir($any($event.target).value)" autocomplete="off" aria-label="Buscar estudiantes" />
          @if (sugerencias().length > 0) {
            <ul class="absolute top-full left-3 right-3 mt-1 list-none p-1 m-0 card shadow-lg z-50">
              @for (r of sugerencias(); track r.id) {
                <li>
                  <a [routerLink]="['/personas', r.id]" (click)="elegirSugerencia(r); busquedaMovil.set(false)" class="flex items-center gap-3 px-3 py-2 rounded-xl no-underline text-ink hover:bg-subtle">
                    <app-avatar [foto]="personas.de(r.id)?.photoUrl ?? null" [genero]="personas.de(r.id)?.profile?.gender ?? null" [nombre]="r.firstName" [tam]="32" />
                    <span class="font-bold truncate">{{ r.firstName }} {{ r.lastName }}</span>
                  </a>
                </li>
              }
              <li><button type="submit" class="w-full text-left px-3 py-2 rounded-xl border-0 bg-transparent text-brand font-bold cursor-pointer hover:bg-subtle">Ver todos los resultados</button></li>
            </ul>
          } @else if (texto().trim().length < 2 && recientes.lista().length > 0) {
            <div class="absolute top-full left-3 right-3 mt-1 p-1 card shadow-lg z-50">
              <app-recientes-busqueda (elegido)="cerrarRecientes(); busquedaMovil.set(false)" />
            </div>
          }
        </form>
      }
    </header>

    @if (menuAbierto()) {
      <div class="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
        <button type="button" class="absolute inset-0 bg-black/55 border-0" aria-label="Cerrar menú" title="Cerrar menú" (click)="menuAbierto.set(false)"></button>
        <aside class="rise absolute left-0 top-0 bottom-0 w-[84%] max-w-[320px] bg-surface shadow-2xl flex flex-col">
          <div class="p-5 bg-brand-soft border-b border-line">
            <div class="flex items-center gap-3">
              <app-avatar [foto]="auth.yo()?.photoUrl ?? null" [genero]="auth.yo()?.profile?.gender ?? null" [nombre]="auth.nombre()" [tam]="56" />
              <div class="min-w-0">
                <p class="m-0 font-display font-bold text-lg leading-tight truncate">{{ auth.yo()?.firstName }} {{ auth.yo()?.lastName }}</p>
                <p class="m-0 text-xs text-muted truncate">{{ auth.yo()?.profile?.career }} · ciclo {{ auth.yo()?.profile?.cycle }}</p>
              </div>
            </div>
            <div class="mt-3 flex items-center gap-2 text-xs font-bold text-muted">
              <app-uni-badge [dominio]="auth.universidad()?.emailDomain ?? null" [tam]="28" />
              <span class="truncate">{{ auth.universidad()?.name }}</span>
            </div>
          </div>
          <nav class="flex-1 overflow-y-auto p-3" aria-label="Menú móvil">
            @for (e of menuMovil(); track e.ruta) {
              <a [routerLink]="e.ruta" routerLinkActive="!bg-brand-soft !text-brand" class="flex items-center gap-3 px-4 h-12 rounded-xl text-[15px] font-bold text-ink no-underline hover:bg-subtle">
                <span class="icon">{{ e.icono }}</span>{{ e.texto }}
              </a>
            }
          </nav>
          <div class="p-3 border-t border-line">
            <a routerLink="/sugerencias" class="flex items-center gap-3 px-4 h-11 rounded-xl text-[15px] font-bold text-ink no-underline hover:bg-subtle" (click)="menuAbierto.set(false)"><span class="icon">lightbulb</span>Sugerencias</a>
            <button type="button" class="flex items-center gap-3 px-4 h-11 w-full rounded-xl text-[15px] font-bold text-ink bg-transparent border-0 cursor-pointer hover:bg-subtle mb-2" (click)="menuAbierto.set(false); pedirTour.pedir()"><span class="icon">tour</span>Ver el tour</button>
            <button type="button" class="btn btn-ghost w-full" (click)="salir()"><span class="icon">logout</span> Cerrar sesión</button>
          </div>
        </aside>
      </div>
    }

    <main class="pt-14 lg:pt-16 pb-24 lg:pb-10 min-h-dvh">
      <div class="max-w-[1200px] mx-auto px-3 sm:px-4 lg:px-6 py-4 lg:py-6">
        @if (cuenta.eliminacion()?.pending) {
          <div class="mb-4 rounded-xl bg-danger-soft p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3" role="status">
            <span class="icon text-danger">schedule</span>
            <p class="m-0 flex-1 text-sm">Tu cuenta está desactivada y se eliminará el <strong>{{ fechaEliminacion() }}</strong>. Nadie puede ver tu perfil.</p>
            <button type="button" class="btn btn-primary !min-h-10" (click)="cancelarEliminacion()">Cancelar la eliminación</button>
          </div>
        }
        <router-outlet />
        @if (!enMensajes()) { <app-pie /> }
      </div>
    </main>

    <nav class="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface border-t border-line pb-[env(safe-area-inset-bottom)]" aria-label="Navegación inferior">
      <div class="grid grid-cols-5 h-16 max-w-xl mx-auto">
        @for (e of barraInferior; track e.ruta) {
          <a [routerLink]="e.ruta" routerLinkActive="!text-brand" class="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-muted no-underline">
            <span class="icon">{{ e.icono }}</span>{{ e.texto }}
            @if (e.ruta === '/conexiones' && pendientes() > 0) { <span class="absolute top-1.5 left-1/2 ml-2 min-w-4 h-4 px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center">{{ pendientes() }}</span> }
            @if (e.ruta === '/mensajes' && sinLeer() > 0) { <span class="absolute top-1.5 left-1/2 ml-2 min-w-4 h-4 px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center">{{ sinLeer() }}</span> }
          </a>
        }
      </div>
    </nav>

    @if (!cuenta.terminos()?.mustAccept && cuenta.edad()?.missing) {
      <div class="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-edad">
        <div class="card p-6 sm:p-8 max-w-md w-full pop">
          <span class="icon icon-fill text-brand !text-[40px]">cake</span>
          <h2 id="titulo-edad" class="font-display text-2xl font-bold mt-2 mb-2">¿Cuándo naciste?</h2>
          <p class="text-sm text-muted m-0 mb-4">Lo pedimos una sola vez para cuidar a los menores de edad. No se muestra a nadie y no podrás cambiarla después.</p>
          <input type="date" class="field" autocomplete="bday" [value]="nacimiento()" (input)="nacimiento.set($any($event.target).value)" />
          @if (errorEdad()) { <p class="error-text mt-2 mb-0">{{ errorEdad() }}</p> }
          <button type="button" class="btn btn-primary w-full !min-h-12 mt-4" [disabled]="guardandoEdad()" (click)="guardarNacimiento()">{{ guardandoEdad() ? 'Un momento…' : 'Guardar' }}</button>
        </div>
      </div>
    }

    @if (!cuenta.terminos()?.mustAccept && !cuenta.edad()?.missing) { <app-tour /> }

    @if (cuenta.terminos()?.mustAccept) {
      <div class="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-terminos">
        <div class="card p-6 sm:p-8 max-w-md w-full pop">
          <span class="icon icon-fill text-brand !text-[40px]">gavel</span>
          <h2 id="titulo-terminos" class="font-display text-2xl font-bold mt-2 mb-2">Actualizamos nuestros términos</h2>
          <p class="text-sm text-muted m-0 mb-4">Para seguir usando ¿Qué sale? lee y acepta los <a routerLink="/terminos" target="_blank" class="font-bold text-brand">términos y condiciones</a> y la <a routerLink="/privacidad" target="_blank" class="font-bold text-brand">política de privacidad</a>. Confirmas también que tienes 16 años o más.</p>
          <button type="button" class="btn btn-primary w-full !min-h-12" [disabled]="aceptando()" (click)="aceptarTerminos()">{{ aceptando() ? 'Un momento…' : 'Acepto' }}</button>
          <button type="button" class="btn btn-ghost w-full mt-2 border-0" (click)="salir()">Ahora no, cerrar sesión</button>
        </div>
      </div>
    }
  `,
})
export class Shell implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly avisos = inject(Avisos);
  protected readonly personas = inject(PersonasService);
  private readonly tiempoReal = inject(TiempoReal);
  private readonly presencia = inject(PresenciaService);
  protected readonly funciones = inject(Funciones);
  private readonly momentos = inject(Momentos);
  private readonly destruir = inject(DestroyRef);
  protected readonly cuenta = inject(CuentaService);
  protected readonly aceptando = signal(false);
  protected readonly nacimiento = signal('');
  protected readonly guardandoEdad = signal(false);
  protected readonly errorEdad = signal('');
  protected readonly fechaEliminacion = computed(() => fechaEliminacion(this.cuenta.eliminacion()?.scheduledFor));

  protected readonly menuAbierto = signal(false);
  protected readonly pedirTour = inject(PedirTour);
  protected readonly busquedaMovil = signal(false);
  protected readonly texto = signal('');
  protected readonly sugerencias = signal<ResumenEstudiante[]>([]);
  protected readonly recientes = inject(BusquedasRecientes);
  protected readonly sugerenciasAbiertas = signal(false);
  private temporizador: ReturnType<typeof setTimeout> | null = null;
  protected readonly pendientes = signal(0);
  protected readonly sinLeer = signal(0);
  protected readonly avisosSinLeer = signal(0);
  protected readonly enMensajes = signal(this.router.url.split('?')[0].startsWith('/mensajes'));

  protected readonly enlaces: Enlace[] = [
    { ruta: '/descubrir', texto: 'Descubrir', icono: 'explore' },
    { ruta: '/conexiones', texto: 'Conexiones', icono: 'group' },
    { ruta: '/mensajes', texto: 'Mensajes', icono: 'chat_bubble' },
    { ruta: '/planes', texto: 'Planes', icono: 'event' },
    { ruta: '/comunidades', texto: 'Comunidades', icono: 'diversity_3' },
  ];
  protected readonly enlacesVisibles = computed<Enlace[]>(() => [...this.enlaces, ...(this.funciones.activa('marketplace') ? [{ ruta: '/mercado', texto: 'Mercado', icono: 'storefront' }] : []), ...(this.funciones.activa('confessions') ? [{ ruta: '/confesiones', texto: 'Confesiones', icono: 'forum' }] : []), ...(this.funciones.activa('academics') ? [{ ruta: '/academico', texto: 'Académico', icono: 'school' }] : [])]);
  protected readonly barraInferior: Enlace[] = [
    { ruta: '/descubrir', texto: 'Descubrir', icono: 'explore' },
    { ruta: '/conexiones', texto: 'Conexiones', icono: 'group' },
    { ruta: '/mensajes', texto: 'Mensajes', icono: 'chat_bubble' },
    { ruta: '/planes', texto: 'Planes', icono: 'event' },
    { ruta: '/perfil', texto: 'Perfil', icono: 'person' },
  ];
  protected readonly menuMovil = computed<Enlace[]>(() => [...this.enlaces, ...(this.funciones.activa('marketplace') ? [{ ruta: '/mercado', texto: 'Mercado', icono: 'storefront' }] : []), ...(this.funciones.activa('confessions') ? [{ ruta: '/confesiones', texto: 'Confesiones', icono: 'forum' }] : []), ...(this.funciones.activa('academics') ? [{ ruta: '/academico', texto: 'Académico', icono: 'school' }] : []), { ruta: '/premium', texto: 'Premium', icono: 'workspace_premium' }, { ruta: '/perfil', texto: 'Mi perfil', icono: 'person' }]);

  ngOnInit(): void {
    this.presencia.iniciar();
    this.destruir.onDestroy(() => this.presencia.detener());
    this.auth.cargarUniversidades().subscribe();
    this.funciones.cargar().subscribe({ next: () => this.momentos.cargar(), error: () => undefined });
    this.cuenta.cargar();
    this.api.avisos().subscribe({ next: (b) => this.avisosSinLeer.set(b.unread), error: () => undefined });
    this.tiempoReal.avisos.pipe(takeUntilDestroyed(this.destruir)).subscribe((a) => this.avisosSinLeer.set(a.unread));
    const token = this.auth.token();
    if (token !== null) this.tiempoReal.conectar(token);
    this.actualizarPendientes();

    this.tiempoReal.matches.pipe(takeUntilDestroyed(this.destruir)).subscribe((aviso) => {
      this.actualizarPendientes();
      this.personas.cargar([aviso.matchedStudentId]).subscribe(() => {
        const persona = this.personas.de(aviso.matchedStudentId);
        this.avisos.celebrar({
          personaId: aviso.matchedStudentId,
          nombre: persona?.firstName ?? aviso.matchedFirstName ?? 'tu conexión',
          foto: persona?.photoUrl ?? null,
          genero: persona?.profile?.gender ?? null,
        });
      });
    });

    this.tiempoReal.mensajes.pipe(takeUntilDestroyed(this.destruir)).subscribe((mensaje) => {
      if (this.enMensajes()) return;
      this.sinLeer.update((n) => n + 1);
      this.personas.cargar([mensaje.senderId]).subscribe(() => this.avisos.info(`Nuevo mensaje de ${this.personas.nombre(mensaje.senderId)}`));
    });

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed(this.destruir)).subscribe((e) => {
      this.funciones.refrescar();
      if ((e as NavigationEnd).urlAfterRedirects.startsWith('/notificaciones')) this.avisosSinLeer.set(0);
      this.menuAbierto.set(false);
      const enMensajes = (e as NavigationEnd).urlAfterRedirects.startsWith('/mensajes');
      this.enMensajes.set(enMensajes);
      if (enMensajes) this.sinLeer.set(0);
      this.actualizarPendientes();
    });
  }

  @HostListener('document:keydown.escape')
  protected alEscape(): void {
    this.menuAbierto.set(false);
  }

  protected alEscribir(valor: string): void {
    this.texto.set(valor);
    if (this.temporizador) clearTimeout(this.temporizador);
    const q = valor.trim();
    if (q.length < 2) {
      this.sugerencias.set([]);
      return;
    }
    this.sugerenciasAbiertas.set(true);
    this.temporizador = setTimeout(() => {
      this.api.buscar(q).subscribe({
        next: (r) => {
          const primeros = r.slice(0, 6);
          this.personas.cargar(primeros.map((x) => x.id)).subscribe(() => this.sugerencias.set(primeros));
        },
        error: () => this.sugerencias.set([]),
      });
    }, 250);
  }

  protected alternarBusquedaMovil(): void {
    this.recientes.cargar();
    this.busquedaMovil.update((v) => !v);
    if (!this.busquedaMovil()) this.sugerencias.set([]);
  }

  protected cerrarSugerencias(): void {
    setTimeout(() => this.sugerenciasAbiertas.set(false), 150);
  }

  protected cerrarRecientes(): void {
    this.sugerenciasAbiertas.set(false);
    this.texto.set('');
  }

  protected elegirSugerencia(r: ResumenEstudiante): void {
    this.recientes.agregar({ tipo: 'persona', id: r.id, nombre: `${r.firstName} ${r.lastName}`.trim() });
    this.sugerenciasAbiertas.set(false);
    this.sugerencias.set([]);
    this.texto.set('');
  }

  protected buscar(evento: Event): void {
    evento.preventDefault();
    this.busquedaMovil.set(false);
    this.sugerenciasAbiertas.set(false);
    const q = this.texto().trim();
    if (q) this.recientes.agregar({ tipo: 'texto', texto: q });
    void this.router.navigate(['/descubrir'], { queryParams: q ? { q } : {} });
  }

  protected salir(): void {
    this.tiempoReal.desconectar();
    this.menuAbierto.set(false);
    this.auth.cerrarSesion();
  }

  private actualizarPendientes(): void {
    this.api.admiradores().subscribe({ next: (a) => this.pendientes.set(a.count), error: () => undefined });
  }

  protected cancelarEliminacion(): void {
    this.cuenta.cancelarEliminacion().subscribe({
      next: () => this.avisos.ok('Cancelaste la eliminación. Tu cuenta sigue activa.'),
      error: () => this.avisos.error('No pudimos cancelar la eliminación. Intenta de nuevo.'),
    });
  }

  protected guardarNacimiento(): void {
    const error = errorDeNacimiento(this.nacimiento());
    if (error) return this.errorEdad.set(error);
    this.guardandoEdad.set(true);
    this.errorEdad.set('');
    this.cuenta.completarNacimiento(this.nacimiento()).subscribe({
      next: () => this.guardandoEdad.set(false),
      error: () => {
        this.guardandoEdad.set(false);
        this.errorEdad.set('No pudimos guardar tu fecha. Intenta de nuevo.');
      },
    });
  }

  protected aceptarTerminos(): void {
    this.aceptando.set(true);
    this.cuenta.aceptarTerminos().subscribe({
      next: () => this.aceptando.set(false),
      error: () => {
        this.aceptando.set(false);
        this.avisos.error('No pudimos guardar tu aceptación. Intenta de nuevo.');
      },
    });
  }
}
