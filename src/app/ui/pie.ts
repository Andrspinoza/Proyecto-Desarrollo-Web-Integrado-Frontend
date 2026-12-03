import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consentimiento } from '../core/consentimiento';
import { AuthService } from '../core/auth.service';
import { PedirTour } from './tour';

@Component({
  selector: 'app-pie',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="text-xs text-muted py-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <span>© 2026 André Espinoza · ¿Qué sale?</span>
      <a routerLink="/terminos" class="text-muted underline-offset-2 hover:underline">Términos</a>
      <a routerLink="/privacidad" class="text-muted underline-offset-2 hover:underline">Privacidad</a>
      <a routerLink="/sugerencias" class="text-muted underline-offset-2 hover:underline inline-flex items-center gap-1"><span class="icon !text-[14px]">lightbulb</span>Sugerencias</a>
      <a routerLink="/reclamaciones" class="text-muted underline-offset-2 hover:underline inline-flex items-center gap-1"><span class="icon !text-[14px]">menu_book</span>Libro de Reclamaciones</a>
      @if (auth.autenticado()) { <button type="button" class="bg-transparent border-0 p-0 text-xs text-muted cursor-pointer hover:underline" (click)="tour.pedir()">Ver el tour</button> }
      @if (consentimiento.disponible) { <button type="button" class="bg-transparent border-0 p-0 text-xs text-muted cursor-pointer hover:underline" (click)="consentimiento.preguntarOtraVez()">Medición de uso</button> }
    </footer>
  `,
})
export class Pie {
  protected readonly consentimiento = inject(Consentimiento);
  protected readonly auth = inject(AuthService);
  protected readonly tour = inject(PedirTour);
}
