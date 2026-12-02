import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { CuentaService, VERSION_TERMINOS } from './cuenta.service';
import { fechaEliminacion } from '../ui/eliminar-cuenta';

describe('CuentaService', () => {
  let cuenta: CuentaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    cuenta = TestBed.inject(CuentaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga la eliminación pendiente y los términos por aceptar', () => {
    cuenta.cargar();
    http.expectOne(`${environment.apiUrl}/account/deletion`).flush({ pending: true, scheduledFor: '2027-01-01T15:00:00Z' });
    http.expectOne(`${environment.apiUrl}/legal/terms`).flush({ currentVersion: VERSION_TERMINOS, acceptedVersion: null, acceptedAt: null, mustAccept: true });
    http.expectOne(`${environment.apiUrl}/students/me/age`).flush({ birthDate: '2009-05-10', missing: false, minor: true });

    expect(cuenta.eliminacion()?.pending).toBe(true);
    expect(cuenta.terminos()?.mustAccept).toBe(true);
    expect(cuenta.edad()?.minor).toBe(true);
  });

  it('si falla la consulta no bloquea la aplicación', () => {
    cuenta.cargar();
    http.expectOne(`${environment.apiUrl}/account/deletion`).flush(null, { status: 404, statusText: 'Not Found' });
    http.expectOne(`${environment.apiUrl}/legal/terms`).flush(null, { status: 500, statusText: 'Error' });
    http.expectOne(`${environment.apiUrl}/students/me/age`).flush(null, { status: 500, statusText: 'Error' });

    expect(cuenta.eliminacion()).toBeNull();
    expect(cuenta.terminos()).toBeNull();
    expect(cuenta.edad()).toBeNull();
  });

  it('completa una sola vez la fecha de nacimiento de una cuenta antigua', () => {
    cuenta.completarNacimiento('2005-03-01').subscribe();
    const req = http.expectOne(`${environment.apiUrl}/students/me/birth-date`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ birthDate: '2005-03-01' });
    req.flush({ birthDate: '2005-03-01', missing: false, minor: false });

    expect(cuenta.edad()?.missing).toBe(false);
  });

  it('al cancelar la eliminación la cuenta deja de estar pendiente', () => {
    cuenta.eliminacion.set({ pending: true, scheduledFor: '2027-01-01T15:00:00Z' });
    cuenta.cancelarEliminacion().subscribe();
    const req = http.expectOne(`${environment.apiUrl}/account/deletion`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(cuenta.eliminacion()?.pending).toBe(false);
  });

  it('acepta la versión vigente que informó el servidor', () => {
    cuenta.terminos.set({ currentVersion: '2027-03-01', acceptedVersion: null, acceptedAt: null, mustAccept: true });
    cuenta.aceptarTerminos().subscribe();
    const req = http.expectOne(`${environment.apiUrl}/legal/terms/accept`);
    expect(req.request.body).toEqual({ version: '2027-03-01' });
    req.flush({ currentVersion: '2027-03-01', acceptedVersion: '2027-03-01', acceptedAt: '2027-03-02T00:00:00Z', mustAccept: false });

    expect(cuenta.terminos()?.mustAccept).toBe(false);
  });
});

describe('fechaEliminacion', () => {
  it('muestra la fecha en hora de Lima', () => {
    expect(fechaEliminacion('2027-01-01T03:00:00Z')).toBe('31 de diciembre de 2026');
    expect(fechaEliminacion(null)).toBe('');
  });
});
