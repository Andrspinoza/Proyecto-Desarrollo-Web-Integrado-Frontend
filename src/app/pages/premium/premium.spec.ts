import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Api } from '../../core/api.service';
import { tituloAdmiradores } from '../../ui/admiradores';
import { limite } from './premium';

describe('premium', () => {
  it('escribe el número de admiradores en singular y plural', () => {
    expect(tituloAdmiradores(1)).toBe('A 1 persona le interesas');
    expect(tituloAdmiradores(7)).toBe('A 7 personas les interesas');
  });

  it('muestra -1 como sin límite', () => {
    expect(limite(-1, 'solicitudes al día')).toBe('solicitudes al día sin límite');
    expect(limite(5, 'solicitudes al día')).toBe('5 solicitudes al día');
  });

  it('en el plan gratis las solicitudes recibidas llegan vacías en vez de fallar', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(Api);
    const http = TestBed.inject(HttpTestingController);
    let recibidas: unknown = null;

    api.recibidas().subscribe((lista) => (recibidas = lista));
    http.expectOne('/api/v1/connections/received').flush({ status: 403 }, { status: 403, statusText: 'Forbidden' });

    expect(recibidas).toEqual([]);
    http.verify();
  });
});
