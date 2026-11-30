import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { Genero } from '../core/api.models';
import { esDeMiInteres } from '../core/interes';

@Component({
  selector: 'app-icono-interes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (corazon()) {
      <span class="icon icon-fill" aria-hidden="true">favorite</span>
    } @else {
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M11.6 1.2c.5 2.1.2 3.7-.5 5.1-.5-.4-1-1.1-1.2-2.2C8.4 5.8 7 7.4 7 9.6c0 .9.2 1.6.6 2.2l4.4-1.9 4.5 1.9c.4-.7.6-1.5.6-2.4 0-2.1-1.1-3.4-2.2-4.3.1 1-.2 2-.7 2.6-.2-2.6-1.4-4.5-2.6-6.5z" />
        <path d="M12 11.9 22.6 16.1c.4.2.4.7 0 .9L12 21.2 1.4 17c-.4-.2-.4-.7 0-.9L12 11.9z" />
        <path d="M6.3 19v2.4c0 .9 2.6 1.9 5.7 1.9s5.7-1 5.7-1.9V19L12 21.3 6.3 19z" />
        <path d="M20.6 16.8h1v3.4h.3c.4 0 .7.3.7.7v1.4c0 .4-.3.7-.7.7h-1.6c-.4 0-.7-.3-.7-.7v-1.4c0-.4.3-.7.7-.7h.3v-3.4z" />
      </svg>
    }
  `,
  styles: [':host { display: inline-flex; align-items: center; }'],
})
export class IconoInteres {
  private readonly auth = inject(AuthService);
  readonly genero = input<Genero | null>(null);
  protected readonly corazon = computed(() => esDeMiInteres(this.auth.yo()?.profile?.interestedIn, this.genero()));
}
