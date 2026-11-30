import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Api } from '../../core/api.service';
import { CodigoVerificacion, mensajeDeCodigo, soloDigitos } from '../../ui/codigo-verificacion';
import { Verificar } from './verificar';

function conflicto(message: string) {
  return new HttpErrorResponse({ status: 409, error: { message } });
}

describe('verificación con código', () => {
  it('deja solo 6 dígitos', () => {
    expect(soloDigitos('48 29-13x9')).toBe('482913');
  });

  it('traduce los errores del código', () => {
    expect(mensajeDeCodigo(conflicto('Verification code is incorrect; 3 attempts left'))).toBe('Código incorrecto. Te quedan 3 intentos.');
    expect(mensajeDeCodigo(conflicto('Verification code is incorrect; 0 attempts left'))).toBe('Código incorrecto. Pide uno nuevo.');
    expect(mensajeDeCodigo(conflicto('Too many incorrect attempts; request a new code'))).toBe('Fallaste 5 veces. Pide un código nuevo.');
    expect(mensajeDeCodigo(conflicto('Verification token has expired; request a new one'))).toBe('El código venció. Pide uno nuevo.');
    expect(mensajeDeCodigo(conflicto('Wait 42 seconds before requesting another verification email'))).toBe('Espera 42 segundos para pedir otro código.');
  });

  function crear(confirmarCorreo = vi.fn(() => of({}))) {
    TestBed.configureTestingModule({
      imports: [CodigoVerificacion],
      providers: [{ provide: Api, useValue: { confirmarCorreo, reenviarVerificacion: vi.fn(() => of(undefined)) } }],
    });
    const fixture = TestBed.createComponent(CodigoVerificacion);
    fixture.componentRef.setInput('correo', ' ana@utp.edu.pe ');
    fixture.componentRef.setInput('clave', 'Clave-123');
    fixture.detectChanges();
    const html = fixture.nativeElement as HTMLElement;
    const escribir = (valor: string) => {
      const campo = html.querySelector<HTMLInputElement>('#codigo')!;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    return { fixture, html, escribir, confirmarCorreo };
  }

  it('envía el correo y el código y avisa cuando quedó verificado', () => {
    const { fixture, html, escribir, confirmarCorreo } = crear();
    const verificado = vi.fn();
    fixture.componentInstance.verificado.subscribe(verificado);

    escribir('482913');
    html.querySelector<HTMLButtonElement>('button[type=submit]')!.click();

    expect(confirmarCorreo).toHaveBeenCalledWith('ana@utp.edu.pe', '482913');
    expect(verificado).toHaveBeenCalled();
  });

  it('muestra cuántos intentos quedan si el código es incorrecto', () => {
    const { fixture, html, escribir } = crear(vi.fn(() => throwError(() => conflicto('Verification code is incorrect; 4 attempts left'))));

    escribir('111111');
    html.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    fixture.detectChanges();

    expect(html.textContent).toContain('Te quedan 4 intentos');
  });

  it('el enlace viejo lleva a iniciar sesión', () => {
    TestBed.configureTestingModule({ imports: [Verificar], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Verificar);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ahora verificamos con un código');
  });
});
