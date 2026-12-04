import { TestBed } from '@angular/core/testing';
import { CarruselFotos, siguienteIndice } from './carrusel-fotos';

describe('carrusel de fotos', () => {
  it('avanza y retrocede sin salirse de las fotos', () => {
    expect(siguienteIndice(0, 3, 1)).toBe(1);
    expect(siguienteIndice(2, 3, 1)).toBe(2);
    expect(siguienteIndice(0, 3, -1)).toBe(0);
    expect(siguienteIndice(0, 0, 1)).toBe(0);
  });

  it('permite ver la imagen completa sin cambiar el ajuste predeterminado de perfiles', () => {
    const fixture = TestBed.createComponent(CarruselFotos);
    fixture.componentRef.setInput('fotos', ['/foto.jpg']);
    fixture.detectChanges();
    const imagen = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(imagen.classList.contains('object-cover')).toBe(true);
    fixture.componentRef.setInput('ajustar', true);
    fixture.detectChanges();
    expect(imagen.classList.contains('object-contain')).toBe(true);
    expect(imagen.classList.contains('object-cover')).toBe(false);
  });
});
