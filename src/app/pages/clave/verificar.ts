import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-verificar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <main class="min-h-dvh flex flex-col items-center justify-center px-4 py-10 bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),var(--color-canvas)_60%)]">
      <a routerLink="/" class="flex items-center gap-2 no-underline text-brand font-display font-bold text-xl mb-6"><img src="logo-quesale-naranja.png" alt="" class="h-9 w-9" /> ¿Qué sale?</a>
      <div class="card w-full max-w-md p-6 sm:p-8 text-center">
        <span class="icon icon-fill text-brand !text-[44px]">pin</span>
        <h1 class="font-display text-2xl font-bold mt-3 mb-2">Ahora verificamos con un código</h1>
        <p class="text-muted m-0">Este enlace ya no se usa. Inicia sesión y te pediremos el código de 6 números que te llega al correo.</p>
        <a routerLink="/acceso" class="btn btn-primary mt-6 w-full">Iniciar sesión</a>
      </div>
    </main>
  `,
})
export class Verificar {}
