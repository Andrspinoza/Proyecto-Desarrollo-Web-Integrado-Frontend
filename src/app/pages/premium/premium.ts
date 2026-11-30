import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ConfigPagosApi, PlanApi, PlanId, SuscripcionApi } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Avisos } from '../../core/avisos.service';
import { CulqiService } from '../../core/culqi.service';
import { mensajeDeError } from '../../core/errores';

export function limite(n: number, unidad: string): string {
  return n < 0 ? `${unidad} sin límite` : `${n} ${unidad}`;
}

const NOMBRES: Record<PlanId, string> = { FREE: 'Gratis', CAMPUS: 'Campus', CAMPUS_PRO: 'Campus Pro' };

@Component({
  selector: 'app-premium',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <div class="max-w-4xl mx-auto">
      <h1 class="font-display font-extrabold text-3xl m-0 flex items-center gap-2"><span class="icon icon-fill text-brand !text-[32px]">workspace_premium</span> Premium</h1>
      <p class="text-muted mt-1 mb-6">Mira quién quiere conocerte y conecta sin límites.</p>

      @if (actual(); as a) {
        @if (a.plan.plan !== 'FREE') {
          <div class="card p-4 mb-6 flex flex-wrap items-center gap-3 border-brand">
            <span class="icon icon-fill text-brand">verified</span>
            <p class="m-0 flex-1">Tienes <strong>{{ nombre(a.plan.plan) }}</strong> hasta el {{ a.endsAt | date: 'd MMM y' }}.</p>
            <button type="button" class="btn btn-ghost !min-h-10" [disabled]="ocupado()" (click)="cancelar()">Cancelar</button>
          </div>
        }
      }

      <div class="grid md:grid-cols-3 gap-4">
        @for (p of planes(); track p.plan) {
          <div class="card p-5 flex flex-col" [class.ring-2]="p.plan === 'CAMPUS'" [class.ring-brand]="p.plan === 'CAMPUS'">
            @if (p.plan === 'CAMPUS') { <span class="chip chip-on self-start !text-xs mb-2">El más elegido</span> }
            <h2 class="font-display text-xl font-bold m-0">{{ nombre(p.plan) }}</h2>
            @if (p.plan !== 'FREE' && p.available === false) {
              <p class="m-0 mt-1"><span class="font-display text-3xl font-extrabold text-muted">Muy pronto</span></p>
            } @else {
              <p class="m-0 mt-1"><span class="font-display text-3xl font-extrabold">S/ {{ p.monthlyPrice.toFixed(2) }}</span><span class="text-muted text-sm">{{ p.plan === 'FREE' ? ' para siempre' : ' por 30 días' }}</span></p>
            }
            <ul class="list-none p-0 m-0 mt-4 space-y-2 text-sm flex-1">
              <li class="flex gap-2"><span class="icon !text-[20px]" [class.text-ok]="p.seesWhoLikesYou" [class.text-muted]="!p.seesWhoLikesYou">{{ p.seesWhoLikesYou ? 'check_circle' : 'blur_on' }}</span>{{ p.seesWhoLikesYou ? 'Ves quién te envió solicitud' : 'Ves cuántos, con fotos difuminadas' }}</li>
              <li class="flex gap-2"><span class="icon !text-[20px] text-ok">check_circle</span>{{ limite(p.dailyConnectionRequests, 'solicitudes al día') }}</li>
              <li class="flex gap-2"><span class="icon !text-[20px] text-ok">check_circle</span>{{ limite(p.dailyMeetupRequests, 'unirte a planes al día') }}</li>
              <li class="flex gap-2"><span class="icon !text-[20px] text-ok">check_circle</span>{{ limite(p.activeOrganizedMeetups, 'planes organizados a la vez') }}</li>
            </ul>
            @if (p.plan !== 'FREE' && p.available === false) {
              <span class="btn btn-ghost mt-5 pointer-events-none">Muy pronto</span>
            } @else if (p.plan === 'FREE') {
              @if (actual()?.plan?.plan === 'FREE') { <span class="btn btn-ghost mt-5 pointer-events-none">Tu plan</span> }
            } @else if (pagos()?.enabled) {
              @if (actual()?.plan?.plan === p.plan) {
                <button type="button" class="btn btn-ghost mt-5" [disabled]="ocupado()" (click)="pagar(p)">Sumar 30 días por S/ {{ p.monthlyPrice.toFixed(2) }}</button>
              } @else if (actual()?.plan?.plan === 'FREE') {
                <button type="button" class="btn btn-primary mt-5" [disabled]="ocupado()" (click)="pagar(p)"><span class="icon">lock</span>{{ ocupado() ? 'Procesando…' : 'Pagar S/ ' + p.monthlyPrice.toFixed(2) }}</button>
              }
            } @else if (actual()?.plan?.plan === p.plan) {
              <span class="btn btn-ghost mt-5 pointer-events-none">Tu plan</span>
            } @else if (actual()?.plan?.plan === 'FREE') {
              <button type="button" class="btn btn-primary mt-5" [disabled]="ocupado()" (click)="suscribirse(p.plan)">Activar {{ nombre(p.plan) }}</button>
            }
          </div>
        }
      </div>
      @if (pagos()?.enabled) {
        <p class="text-xs text-muted mt-5 mb-0 text-center flex items-center justify-center gap-1"><span class="icon !text-[16px]">lock</span> Pago seguro con Culqi, con tarjeta o Yape. Cada pago te da 30 días y no se renueva solo.</p>
      } @else {
        <p class="text-xs text-muted mt-5 mb-0 text-center">Versión de prueba: activar un plan no cobra nada y dura 30 días.</p>
      }
    </div>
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
  protected readonly limite = limite;

  ngOnInit(): void {
    this.api.planes().subscribe({ next: (p) => this.planes.set(p), error: (e: unknown) => this.avisos.error(mensajeDeError(e)) });
    this.api.configPagos().subscribe({ next: (c) => this.pagos.set(c), error: () => this.pagos.set(null) });
    this.cargar();
  }

  protected nombre(plan: PlanId): string {
    return NOMBRES[plan];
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

  protected cancelar(): void {
    this.ejecutar(this.api.cancelarSuscripcion(), 'Volviste al plan gratis.');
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
