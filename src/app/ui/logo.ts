import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TemaService } from '../core/tema';

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<img [src]="fuente()" alt="" class="block h-full w-full object-contain" />`,
  styles: [':host { display: inline-block; flex-shrink: 0; }'],
})
export class Logo {
  private readonly temas = inject(TemaService);
  protected readonly fuente = computed(() => (this.temas.tema() === 'oscuro' ? 'logo-quesale-oscuro.png' : 'logo-quesale.png'));
}
