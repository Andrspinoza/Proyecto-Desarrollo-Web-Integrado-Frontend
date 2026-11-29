import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { AnaliticaService, eventoDeApi } from './analitica';

export const analiticaInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const evento = eventoDeApi(peticion.method, peticion.url);
  if (!evento) return siguiente(peticion);
  const analitica = inject(AnaliticaService);
  return siguiente(peticion).pipe(
    tap((respuesta) => {
      if (respuesta instanceof HttpResponse) analitica.capturar(evento);
    }),
  );
};
