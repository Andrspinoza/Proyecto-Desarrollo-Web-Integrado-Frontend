import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api.service';
import { HojaReclamacion, ReclamoRegistrado, errorDeReclamo } from '../../core/reclamaciones';
import { mensajeDeError } from '../../core/errores';
import { Logo } from '../../ui/logo';
import { Pie } from '../../ui/pie';

@Component({
  selector: 'app-reclamaciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, Pie],
  template: `
    <div class="min-h-dvh bg-canvas px-4 py-6">
      <div class="max-w-2xl mx-auto">
        <a routerLink="/" class="flex items-center gap-2 no-underline text-brand font-display font-bold text-xl mb-6"><app-logo class="h-8 w-8" /> ¿Qué sale?</a>
        <h1 class="font-display font-extrabold text-3xl m-0 flex items-center gap-2"><span class="icon text-brand !text-[32px]">menu_book</span> Libro de Reclamaciones</h1>
        <p class="text-muted mt-1">Proveedor: ¿Qué sale? · André Espinoza · contacto&#64;que-sale.me. Conforme al Código de Protección y Defensa del Consumidor (Ley N.° 29571).</p>

        @if (registrado(); as r) {
          <div class="card p-6 text-center mt-4">
            <span class="icon icon-fill text-ok !text-[44px]">task_alt</span>
            <p class="font-display text-xl font-bold mt-2 mb-1">Registramos tu {{ r.kind === 'CLAIM' ? 'reclamo' : 'queja' }}</p>
            <p class="m-0">Código de tu hoja: <strong>{{ r.code }}</strong></p>
            <p class="text-muted mt-2 mb-0">Te enviamos una copia a {{ r.email }}. Te responderemos en un plazo máximo de {{ r.responseBusinessDays }} días hábiles.</p>
            <a routerLink="/" class="btn btn-ghost mt-5">Volver al inicio</a>
          </div>
        } @else {
          <form class="card p-5 mt-4 space-y-5" (submit)="enviar($event)" novalidate>
            <fieldset class="space-y-3 border-0 p-0 m-0">
              <legend class="font-display font-bold text-lg mb-2">1. Tus datos</legend>
              <input class="field" maxlength="120" placeholder="Nombres y apellidos" aria-label="Nombres y apellidos" [value]="h().fullName" (input)="set('fullName', $any($event.target).value)" />
              <div class="grid grid-cols-[auto_1fr] gap-3">
                <select class="field !w-auto" aria-label="Tipo de documento" [value]="h().documentType" (change)="set('documentType', $any($event.target).value)">
                  <option value="DNI">DNI</option><option value="CE">Carné de extranjería</option><option value="PASSPORT">Pasaporte</option>
                </select>
                <input class="field" maxlength="20" placeholder="Número de documento" aria-label="Número de documento" [value]="h().documentNumber" (input)="set('documentNumber', $any($event.target).value)" />
              </div>
              <input class="field" maxlength="200" placeholder="Domicilio" aria-label="Domicilio" [value]="h().address" (input)="set('address', $any($event.target).value)" />
              <div class="grid grid-cols-2 gap-3">
                <input class="field" maxlength="20" inputmode="tel" placeholder="Teléfono" aria-label="Teléfono" [value]="h().phone" (input)="set('phone', $any($event.target).value)" />
                <input class="field" maxlength="120" type="email" placeholder="Correo" aria-label="Correo" [value]="h().email" (input)="set('email', $any($event.target).value)" />
              </div>
              <input class="field" maxlength="120" placeholder="Si eres menor de edad: nombre de tu padre, madre o apoderado" aria-label="Padre, madre o apoderado" [value]="h().guardianName" (input)="set('guardianName', $any($event.target).value)" />
            </fieldset>

            <fieldset class="space-y-3 border-0 p-0 m-0">
              <legend class="font-display font-bold text-lg mb-2">2. Bien contratado</legend>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" class="chip cursor-pointer justify-center !min-h-10" [class.chip-on]="h().item === 'SERVICE'" (click)="set('item', 'SERVICE')">Servicio</button>
                <button type="button" class="chip cursor-pointer justify-center !min-h-10" [class.chip-on]="h().item === 'PRODUCT'" (click)="set('item', 'PRODUCT')">Producto</button>
              </div>
              <input class="field" inputmode="decimal" placeholder="Monto reclamado en soles (opcional)" aria-label="Monto" [value]="h().monto" (input)="set('monto', $any($event.target).value)" />
              <input class="field" maxlength="500" placeholder="Descripción: por ejemplo, plan Campus de 30 días" aria-label="Descripción del bien" [value]="h().itemDescription" (input)="set('itemDescription', $any($event.target).value)" />
            </fieldset>

            <fieldset class="space-y-3 border-0 p-0 m-0">
              <legend class="font-display font-bold text-lg mb-2">3. Detalle</legend>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" class="chip cursor-pointer justify-center !min-h-10" [class.chip-on]="h().kind === 'CLAIM'" title="Disconformidad con el producto o servicio" (click)="set('kind', 'CLAIM')">Reclamo</button>
                <button type="button" class="chip cursor-pointer justify-center !min-h-10" [class.chip-on]="h().kind === 'GRIEVANCE'" title="Malestar con la atención, sin relación con el producto o servicio" (click)="set('kind', 'GRIEVANCE')">Queja</button>
              </div>
              <p class="text-xs text-muted m-0"><strong>Reclamo:</strong> no estás conforme con el producto o servicio. <strong>Queja:</strong> no estás conforme con la atención recibida.</p>
              <textarea class="field" rows="4" maxlength="2000" placeholder="Cuéntanos qué pasó" aria-label="Detalle" [value]="h().detail" (input)="set('detail', $any($event.target).value)"></textarea>
              <textarea class="field" rows="2" maxlength="1000" placeholder="¿Qué pides?" aria-label="Pedido" [value]="h().request" (input)="set('request', $any($event.target).value)"></textarea>
            </fieldset>

            @if (error()) { <p class="error-text m-0">{{ error() }}</p> }
            <p class="text-xs text-muted m-0">La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el Indecopi.</p>
            <button type="submit" class="btn btn-primary w-full !min-h-12" [disabled]="enviando()">{{ enviando() ? 'Enviando…' : 'Enviar hoja de reclamación' }}</button>
          </form>
        }
        <app-pie />
      </div>
    </div>
  `,
})
export class Reclamaciones {
  private readonly api = inject(Api);
  protected readonly h = signal<HojaReclamacion>({
    fullName: '', documentType: 'DNI', documentNumber: '', address: '', phone: '', email: '', guardianName: '',
    item: 'SERVICE', monto: '', itemDescription: '', kind: 'CLAIM', detail: '', request: '',
  });
  protected readonly error = signal('');
  protected readonly enviando = signal(false);
  protected readonly registrado = signal<ReclamoRegistrado | null>(null);

  protected set<K extends keyof HojaReclamacion>(clave: K, valor: HojaReclamacion[K]): void {
    this.h.update((x) => ({ ...x, [clave]: valor }));
  }

  protected enviar(evento: Event): void {
    evento.preventDefault();
    const resultado = errorDeReclamo(this.h());
    if (typeof resultado === 'string') return this.error.set(resultado);
    this.error.set('');
    this.enviando.set(true);
    this.api.registrarReclamo(resultado).subscribe({
      next: (r) => {
        this.enviando.set(false);
        this.registrado.set(r);
      },
      error: (e: unknown) => {
        this.enviando.set(false);
        this.error.set(mensajeDeError(e, 'No pudimos registrar tu hoja. Intenta de nuevo.'));
      },
    });
  }
}
