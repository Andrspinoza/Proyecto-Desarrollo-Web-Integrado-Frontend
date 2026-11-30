import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { metaUniversidad } from '../core/universidades';
import { UniBadge } from './uni-badge';

@Component({
  selector: 'app-universidad-etiqueta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UniBadge],
  template: `
    @if (universidad(); as u) {
      <span class="inline-flex items-center gap-2 min-w-0 max-w-full" [attr.title]="nombre()">
        <app-uni-badge [dominio]="u.emailDomain" [tam]="tam()" />
        <span class="min-w-0 truncate text-sm font-semibold text-ink"><strong>{{ sigla() }}</strong>@if (completo()) {<span class="text-muted font-medium"> · {{ nombre() }}</span>}</span>
      </span>
    }
  `,
  styles: [':host { display: inline-flex; min-width: 0; max-width: 100%; }'],
})
export class UniversidadEtiqueta {
  private readonly auth = inject(AuthService);
  readonly universidadId = input<number | null>(null);
  readonly tam = input(24);
  readonly completo = input(true);

  protected readonly universidad = computed(() => this.auth.universidades().find((u) => u.id === this.universidadId()) ?? null);
  protected readonly sigla = computed(() => metaUniversidad(this.universidad()?.emailDomain ?? null).sigla);
  protected readonly nombre = computed(() => {
    const u = this.universidad();
    if (!u) return '';
    const meta = metaUniversidad(u.emailDomain);
    return meta.nombre === meta.sigla ? u.name : meta.nombre;
  });
}
