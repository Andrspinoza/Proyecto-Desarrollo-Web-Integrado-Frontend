import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { AnaliticaService } from './core/analitica';
import { analiticaInterceptor } from './core/analitica.interceptor';
import { authInterceptor } from './core/auth.interceptor';
import { TemaService } from './core/tema';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideHttpClient(withInterceptors([authInterceptor, analiticaInterceptor])),
    provideAppInitializer(() => {
      inject(TemaService);
      inject(AnaliticaService);
    }),
  ],
};
