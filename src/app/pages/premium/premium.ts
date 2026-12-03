import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ConfigPagosApi, PlanApi, PlanId, SuscripcionApi } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Avisos } from '../../core/avisos.service';
import { CulqiService } from '../../core/culqi.service';
import { mensajeDeError } from '../../core/errores';
import { Modal } from '../../ui/modal';

export function limite(n: number, unidad: string): string {
  return n < 0 ? `${unidad} sin límite` : `${n} ${unidad}`;
}

export const AYUDA_PLANES: Record<PlanId, string> = {
  FREE: "Para empezar. Las solicitudes se renuevan cada 48 h: 5 a estudiantes de tu universidad y 2 a otras universidades.",
  CAMPUS: "Sin límite de solicitudes y ves quién vio tu perfil. Puedes pagar 30 días o suscribirte cada mes.",
  CAMPUS_PRO: "Todo lo de Campus y más beneficios que iremos sumando.",
};

const NOMBRES: Record<PlanId, string> = { FREE: 'Gratis', CAMPUS: 'Campus', CAMPUS_PRO: 'Campus Pro' };

export function beneficiosDe(plan: PlanApi): string[] {
  if (plan.plan === 'FREE') {
    return [
      'Ves cuántas personas vieron tu perfil, sin saber quiénes',
      'Cada 48 h: 5 solicitudes en tu universidad y 2 a otras',
      `Únete a ${plan.dailyMeetupRequests} planes al día`,
      `Organiza ${plan.activeOrganizedMeetups} plan a la vez`,
    ];
  }
  if (plan.plan === 'CAMPUS') {
    return ['Ves quién vio tu perfil y cuántas veces', 'Solicitudes de conexión sin límite', 'Únete a planes sin límite', 'Organiza planes sin límite'];
  }
  return ['Todo lo del plan Campus', 'Aparece primero en Descubrir', 'Filtros por universidad, carrera y ciclo', 'Modo incógnito al ver perfiles'];
}

@Component({
  selector: 'app-premium',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Modal],
  template: `
    <div class="max-w-4xl mx-auto">
      <h1 class="font-display font-extrabold text-3xl m-0 flex items-center gap-2"><span class="icon icon-fill text-brand !text-[32px]">workspace_premium</span> Premium</h1>
      <p class="text-muted mt-1 mb-6">Mira quién vio tu perfil y conecta sin límites.</p>

      @if (actual(); as a) {
        @if (a.plan.plan !== 'FREE') {
          <div class="card p-4 mb-6 flex flex-wrap items-center gap-3 border-brand">
            <span class="icon icon-fill text-brand">verified</span>
            <p class="m-0 flex-1">
              Tienes <strong>{{ nombre(a.plan.plan) }}</strong>
              @if (a.autoRenew) { y se renueva solo el {{ a.endsAt | date: 'd MMM y' }}. }
              @else { hasta el {{ a.endsAt | date: 'd MMM y' }}. }
            </p>
            @if (a.autoRenew) {
              <button type="button" class="btn btn-ghost !min-h-10" [disabled]="ocupado()" (click)="cancelar()" title="Tu plan sigue activo hasta la fecha de fin y luego no se cobra otra vez">Cancelar renovación</button>
            }
          </div>
        }
      }

      <div class="grid md:grid-cols-3 gap-4">
        @for (p of planes(); track p.plan) {
          <div class="card p-5 flex flex-col" [class.ring-2]="esActual(p.plan)" [class.ring-brand]="esActual(p.plan)">
            @if (esActual(p.plan)) { <span class="chip chip-on self-start !text-xs mb-2">Plan actual</span> }
            @else if (p.plan === 'CAMPUS') { <span class="chip self-start !text-xs mb-2">El más elegido</span> }
            <h2 class="font-display text-xl font-bold m-0 flex items-center gap-1">{{ nombre(p.plan) }} <span class="icon !text-[18px] text-muted cursor-help" tabindex="0" [title]="ayuda(p.plan)" [attr.aria-label]="ayuda(p.plan)">info</span></h2>
            <p class="text-xs text-muted m-0 mt-1">{{ ayuda(p.plan) }}</p>
            @if (p.plan !== 'FREE' && p.available === false) {
              <p class="m-0 mt-1"><span class="font-display text-3xl font-extrabold text-muted">Muy pronto</span></p>
            } @else {
              <p class="m-0 mt-1"><span class="font-display text-3xl font-extrabold">S/ {{ p.monthlyPrice.toFixed(2) }}</span>@if (p.plan !== 'FREE') { <span class="text-muted text-sm"> al mes</span> }</p>
            }
            <ul class="list-none p-0 m-0 mt-4 space-y-2 text-sm flex-1">
              @for (b of beneficios(p); track b) {
                <li class="flex gap-2"><span class="icon !text-[20px] text-ok">check_circle</span>{{ b }}</li>
              }
            </ul>
            <div class="mt-5 flex flex-col gap-2">
              @if (p.plan !== 'FREE' && p.available === false) {
                <span class="btn btn-ghost pointer-events-none">Muy pronto</span>
              } @else if (esActual(p.plan)) {
                <span class="btn btn-ghost pointer-events-none">Plan actual</span>
                @if (p.plan !== 'FREE' && !actual()?.autoRenew && pagos()?.enabled) {
                  <button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="pagar(p)" title="Pago único: suma 30 días a tu plan actual, sin renovación automática">Sumar 30 días por S/ {{ p.monthlyPrice.toFixed(2) }}</button>
                }
              } @else if (p.plan === 'FREE') {
                <span class="btn btn-ghost pointer-events-none">Plan gratuito</span>
              } @else if (!hayPlanPago()) {
                @if (pagos()?.enabled) {
                  <button type="button" class="btn btn-primary" [disabled]="ocupado()" (click)="abrirSuscripcion()" title="Se cobra cada mes con tu tarjeta hasta que canceles la renovación"><span class="icon">autorenew</span>Suscribirme · S/ {{ p.monthlyPrice.toFixed(2) }} al mes</button>
                  <button type="button" class="btn btn-ghost" [disabled]="ocupado()" (click)="pagar(p)" title="Pago único por 30 días con tarjeta o Yape; no se renueva solo"><span class="icon">lock</span>{{ ocupado() ? 'Procesando…' : 'Pagar 30 días · tarjeta o Yape' }}</button>
                } @else {
                  <button type="button" class="btn btn-primary" [disabled]="ocupado()" (click)="suscribirse(p.plan)" title="Activa este plan en tu cuenta">Activar {{ nombre(p.plan) }}</button>
                }
              }
            </div>
          </div>
        }
      </div>
      @if (pagos()?.enabled) {
        <p class="text-xs text-muted mt-5 mb-0 text-center flex items-center justify-center gap-1"><span class="icon !text-[16px]">lock</span> Pago seguro con Culqi. La suscripción se cobra cada mes con tarjeta y la cancelas cuando quieras; el pago de 30 días no se renueva solo.</p>
      } @else {
        <p class="text-xs text-muted mt-5 mb-0 text-center">Versión de prueba: activar un plan no cobra nada y dura 30 días.</p>
      }
    </div>

    @if (formulario()) {
      <app-modal titulo="Suscribirme a Campus" (cerrar)="formulario.set(false)">
        <form class="space-y-4" (submit)="continuarSuscripcion($event)" novalidate>
          <p class="text-sm text-muted m-0">Culqi pide estos datos para crear tu suscripción mensual. Se cobra con tarjeta; después puedes cancelarla cuando quieras.</p>
          <div><label class="label" for="telefono">Celular</label><input id="telefono" class="field" inputmode="numeric" maxlength="9" placeholder="999888777" [value]="telefono()" (input)="telefono.set($any($event.target).value.replace(/\D/g, '').slice(0, 9))" /></div>
          <div><label class="label" for="direccion">Dirección</label><input id="direccion" class="field" maxlength="100" placeholder="Av. Arequipa 123" [value]="direccion()" (input)="direccion.set($any($event.target).value)" /></div>
          <div><label class="label" for="ciudad">Ciudad</label><input id="ciudad" class="field" maxlength="30" placeholder="Lima" [value]="ciudad()" (input)="ciudad.set($any($event.target).value)" /></div>
          @if (errorFormulario()) { <p class="error-text m-0">{{ errorFormulario() }}</p> }
          <button type="submit" class="btn btn-primary w-full !min-h-12" [disabled]="ocupado()">Continuar con la tarjeta</button>
        </form>
      </app-modal>
    }
  `,
})
export class Premium implements OnInit {
  private readonly api = inject(Api);
  private readonly avisos = inject(Avisos);
  private readonly auth = inject(AuthService);
  private readonly culqi = inject(CulqiService);
  protected readonly planes = signal<PlanApi[]>([]);
  protected readonly pagos = signal<ConfigPagosApi | null>(null);
  protected readonly actual = signal<SuscripcionApi | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly formulario = signal(false);
  protected readonly telefono = signal('');
  protected readonly direccion = signal('');
  protected readonly ciudad = signal('');
  protected readonly errorFormulario = signal('');
  protected readonly limite = limite;
  protected readonly hayPlanPago = computed(() => (this.actual()?.plan.plan ?? 'FREE') !== 'FREE');

  ngOnInit(): void {
    this.api.planes().subscribe({ next: (p) => this.planes.set(p), error: (e: unknown) => this.avisos.error(mensajeDeError(e)) });
    this.api.configPagos().subscribe({ next: (c) => this.pagos.set(c), error: () => this.pagos.set(null) });
    this.cargar();
  }

  protected ayuda(plan: PlanId): string {
    return AYUDA_PLANES[plan];
  }

  protected nombre(plan: PlanId): string {
    return NOMBRES[plan];
  }

  protected beneficios(plan: PlanApi): string[] {
    return beneficiosDe(plan);
  }

  protected esActual(plan: PlanId): boolean {
    return (this.actual()?.plan.plan ?? 'FREE') === plan;
  }

  protected suscribirse(plan: PlanId): void {
    this.ejecutar(this.api.suscribirse(plan), `¡Listo! Ya tienes ${NOMBRES[plan]}.`);
  }

  protected pagar(p: PlanApi): void {
    const config = this.pagos();
    const correo = this.auth.yo()?.email;
    if (!config?.enabled || !config.publicKey || !correo) return this.avisos.error('Los pagos no están disponibles en este momento.');
    this.ocupado.set(true);
    this.culqi
      .pagar({ publicKey: config.publicKey, titulo: `¿Qué sale? ${NOMBRES[p.plan]}`, montoEnCentimos: Math.round(p.monthlyPrice * 100), correo })
      .then(
        (token) => this.ejecutar(this.api.pagarPlan(p.plan, token, correo), `¡Pago listo! Tienes ${NOMBRES[p.plan]} por 30 días.`),
        (e: unknown) => {
          this.ocupado.set(false);
          this.avisos.error(e instanceof Error ? e.message : 'No se pudo procesar el pago.');
        },
      );
  }

  protected abrirSuscripcion(): void {
    this.errorFormulario.set('');
    this.formulario.set(true);
  }

  protected continuarSuscripcion(evento: Event): void {
    evento.preventDefault();
    const yo = this.auth.yo();
    const config = this.pagos();
    const plan = this.planes().find((p) => p.plan === 'CAMPUS');
    if (!yo?.email || !config?.publicKey || !plan) return;
    if (!/^[0-9]{9}$/.test(this.telefono())) return this.errorFormulario.set('Escribe tu celular de 9 números.');
    if (this.direccion().trim().length < 5) return this.errorFormulario.set('Escribe tu dirección.');
    if (this.ciudad().trim().length < 2) return this.errorFormulario.set('Escribe tu ciudad.');
    this.formulario.set(false);
    this.ocupado.set(true);
    this.culqi
      .pagar({ publicKey: config.publicKey, titulo: '¿Qué sale? Campus mensual', montoEnCentimos: Math.round(plan.monthlyPrice * 100), correo: yo.email, soloTarjeta: true })
      .then(
        (token) =>
          this.ejecutar(
            this.api.suscribirMensual({ plan: 'CAMPUS', token, email: yo.email!, firstName: yo.firstName, lastName: yo.lastName, phone: this.telefono(), address: this.direccion().trim(), city: this.ciudad().trim() }),
            '¡Listo! Tu suscripción a Campus está activa.',
          ),
        (e: unknown) => {
          this.ocupado.set(false);
          this.avisos.error(e instanceof Error ? e.message : 'No se pudo procesar el pago.');
        },
      );
  }

  protected cancelar(): void {
    this.ejecutar(this.api.cancelarSuscripcion(), 'Cancelaste la renovación. Conservas Campus hasta la fecha pagada.');
  }

  private cargar(): void {
    this.api.miSuscripcion().subscribe({ next: (s) => this.actual.set(s), error: () => undefined });
  }

  private ejecutar(llamada: ReturnType<Api['miSuscripcion']>, ok: string): void {
    this.ocupado.set(true);
    llamada.subscribe({
      next: (s) => {
        this.ocupado.set(false);
        this.actual.set(s);
        this.avisos.ok(ok);
      },
      error: (e: unknown) => {
        this.ocupado.set(false);
        this.avisos.error(mensajeDeError(e));
      },
    });
  }
}
