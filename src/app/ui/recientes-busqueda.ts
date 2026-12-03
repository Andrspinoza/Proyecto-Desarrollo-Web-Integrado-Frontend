import { ChangeDetectionStrategy, Component, OnInit, inject, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BusquedaReciente, BusquedasRecientes, claveDe } from '../core/busquedas-recientes';
import { PersonasService } from '../core/personas.service';
import { Avatar } from './avatar';

@Component({
  selector: 'app-recientes-busqueda',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar],
  template: `
    <div class="flex items-center justify-between px-3 pt-2 pb-1">
      <span class="font-display font-bold text-ink">Recientes</span>
      @if (editando()) {
        <span class="flex gap-3">
          <button type="button" class="border-0 bg-transparent text-sm text-muted cursor-pointer p-0" (click)="recientes.borrarTodo()">Borrar todo</button>
          <button type="button" class="border-0 bg-transparent text-sm text-brand font-bold cursor-pointer p-0" (click)="editando.set(false)">Listo</button>
        </span>
      } @else {
        <button type="button" class="border-0 bg-transparent text-sm text-brand font-bold cursor-pointer p-0" title="Quitar búsquedas recientes" (click)="editando.set(true)">Editar</button>
      }
    </div>
    <ul class="list-none p-0 m-0">
      @for (b of recientes.lista(); track clave(b)) {
        <li class="flex items-center gap-1 rounded-xl hover:bg-subtle">
          <button type="button" class="flex-1 min-w-0 flex items-center gap-3 px-3 py-2 border-0 bg-transparent text-left text-ink cursor-pointer" (click)="abrir(b)">
            @if (b.tipo === 'persona') {
              <app-avatar [foto]="personas.de(b.id)?.photoUrl ?? null" [genero]="personas.de(b.id)?.profile?.gender ?? null" [nombre]="b.nombre" [tam]="36" />
              <span class="font-bold truncate">{{ personas.nombre(b.id) || b.nombre }}</span>
            } @else {
              <span class="h-9 w-9 rounded-full bg-subtle grid place-items-center shrink-0"><span class="icon text-muted !text-[20px]">search</span></span>
              <span class="truncate">{{ b.texto }}</span>
            }
          </button>
          <button type="button" class="h-9 w-9 shrink-0 grid place-items-center rounded-full border-0 bg-transparent text-muted cursor-pointer hover:bg-line" [attr.aria-label]="'Quitar ' + (b.tipo === 'persona' ? b.nombre : b.texto) + ' de recientes'" title="Quitar" (click)="recientes.quitar(b)"><span class="icon !text-[18px]">close</span></button>
        </li>
      }
    </ul>
  `,
})
export class RecientesBusqueda implements OnInit {
  protected readonly recientes = inject(BusquedasRecientes);
  protected readonly personas = inject(PersonasService);
  private readonly router = inject(Router);
  protected readonly editando = signal(false);
  readonly elegido = output<void>();

  ngOnInit(): void {
    this.recientes.cargar();
    const ids = this.recientes.lista().filter((b) => b.tipo === 'persona').map((b) => (b as { id: number }).id);
    if (ids.length > 0) this.personas.cargar(ids).subscribe({ error: () => undefined });
  }

  protected clave(b: BusquedaReciente): string {
    return claveDe(b);
  }

  protected abrir(b: BusquedaReciente): void {
    this.recientes.agregar(b);
    this.elegido.emit();
    if (b.tipo === 'persona') void this.router.navigate(['/personas', b.id]);
    else void this.router.navigate(['/descubrir'], { queryParams: { q: b.texto } });
  }
}
