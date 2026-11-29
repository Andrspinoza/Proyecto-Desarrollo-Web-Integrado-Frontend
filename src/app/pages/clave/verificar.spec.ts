import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Api } from '../../core/api.service';
import { Verificar } from './verificar';

describe('Verificar', () => {
  function crear(token: string | null) {
    const confirmarCorreo = vi.fn(() => of({}));
    TestBed.configureTestingModule({
      imports: [Verificar],
      providers: [
        provideRouter([]),
        { provide: Api, useValue: { confirmarCorreo } },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(token ? { token } : {}) } } },
      ],
    });
    const fixture = TestBed.createComponent(Verificar);
    fixture.detectChanges();
    return { fixture, confirmarCorreo, html: () => fixture.nativeElement as HTMLElement };
  }

  it('abrir el enlace no confirma: espera a que se pulse el botón', () => {
    const { fixture, confirmarCorreo, html } = crear('abc');
    expect(confirmarCorreo).not.toHaveBeenCalled();

    html().querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();

    expect(confirmarCorreo).toHaveBeenCalledWith('abc');
    expect(html().textContent).toContain('¡Correo verificado!');
  });

  it('sin token muestra el enlace como no válido', () => {
    const { confirmarCorreo, html } = crear(null);
    expect(confirmarCorreo).not.toHaveBeenCalled();
    expect(html().textContent).toContain('Enlace no válido');
  });
});
