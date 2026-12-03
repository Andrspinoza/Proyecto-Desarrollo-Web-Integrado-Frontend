import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consentimiento } from '../core/consentimiento';

@Component({
  selector: 'app-aviso-medicion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    @if (consentimiento.preguntar()) {
      <div class="fixed z-[95] inset-x-3 bottom-24 lg:bottom-6 mx-auto max-w-xl card shadow-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3" role="dialog" aria-label="Medición de uso">
        <p class="m-0 text-sm flex-1">Usamos medición de uso para mejorar la app, sin tu nombre ni tu correo y sin grabar tu pantalla. <a routerLink="/privacidad" class="font-bold text-brand">Más información</a></p>
        <div class="flex gap-2 shrink-0">
          <button type="button" class="btn btn-ghost !min-h-10" (click)="consentimiento.elegir('no')">Rechazar</button>
          <button type="button" class="btn btn-primary !min-h-10" (click)="consentimiento.elegir('si')">Aceptar</button>
        </div>
      </div>
    }
  `,
})
export class AvisoMedicion {
  protected readonly consentimiento = inject(Consentimiento);
}
