import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AvisoApi } from '../../core/api.models';
import { Api } from '../../core/api.service';
import { destinoAviso, iconoAviso, textoAviso } from '../../core/avisos-texto';
import { Avatar } from '../../ui/avatar';

@Component({
  selector: 'app-notificaciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Avatar],
  template: `
    <div class="max-w-2xl mx-auto">
      <h1 class="font-display font-extrabold text-3xl m-0 mb-4">Notificaciones</h1>
      @if (cargando()) { <div class="card p-8 text-center text-muted">Cargando…</div> }
      @else if (lista().length === 0) {
        <div class="card p-8 text-center"><span class="icon text-brand !text-[40px]">notifications</span><p class="font-display text-lg font-bold mt-2 mb-1">Todo al día</p><p class="text-muted m-0">Aquí verás solicitudes, mensajes, planes, juegos y respuestas a tus confesiones.</p></div>
      } @else {
        <ul class="list-none p-0 m-0 card divide-y divide-line overflow-hidden">
          @for (a of lista(); track a.id) {
            <li>
              <button type="button" class="w-full flex items-center gap-3 p-3 text-left bg-transparent border-0 cursor-pointer hover:bg-subtle" [class.bg-brand-soft]="!a.read" (click)="ir(a)">
                @if (a.blurred) {
                  <span class="h-11 w-11 rounded-full overflow-hidden shrink-0 bg-[linear-gradient(135deg,#f5894d,#b84100)] grid place-items-center"><span class="icon text-white blur-[1px]">person</span></span>
                } @else if (a.actorId) {
                  <app-avatar [foto]="a.actorPhotoKey ? '/api/v1/photos/' + a.actorPhotoKey : null" [genero]="null" [nombre]="a.actorName ?? ''" [tam]="44" />
                } @else {
                  <span class="h-11 w-11 rounded-full bg-subtle grid place-items-center shrink-0"><span class="icon text-brand">{{ icono(a) }}</span></span>
                }
                <span class="flex-1 min-w-0">
                  <span class="block text-[15px] leading-snug" [class.font-bold]="!a.read">{{ texto(a) }}</span>
                  <span class="block text-xs text-muted mt-0.5"><span class="icon !text-[14px] align-middle">{{ icono(a) }}</span> {{ a.createdAt | date: 'd MMM, h:mm a' }}</span>
                </span>
                @if (!a.read) { <span class="h-2.5 w-2.5 rounded-full bg-brand shrink-0" aria-label="Sin leer"></span> }
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class Notificaciones implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  protected readonly lista = signal<AvisoApi[]>([]);
  protected readonly cargando = signal(true);

  ngOnInit(): void {
    this.api.avisos().subscribe({
      next: (b) => {
        this.lista.set(b.items);
        this.cargando.set(false);
        if (b.unread > 0) this.api.leerAvisos().subscribe({ error: () => undefined });
      },
      error: () => this.cargando.set(false),
    });
  }

  protected texto(a: AvisoApi): string {
    return textoAviso(a);
  }

  protected icono(a: AvisoApi): string {
    return iconoAviso(a);
  }

  protected ir(a: AvisoApi): void {
    const destino = destinoAviso(a);
    void this.router.navigate(destino.ruta, destino.query ? { queryParams: destino.query } : {});
  }
}
