import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Api } from './api.service';
import { PresenciaService } from './presencia.service';

describe('PresenciaService', () => {
  it('envía presencia periódica una sola vez y la detiene al salir', () => {
    vi.useFakeTimers();
    const ping = vi.fn(() => of(undefined));
    TestBed.configureTestingModule({ providers: [PresenciaService, { provide: Api, useValue: { pingPresencia: ping } }] });
    const servicio = TestBed.inject(PresenciaService);
    servicio.iniciar();
    servicio.iniciar();
    expect(ping).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(ping).toHaveBeenCalledTimes(2);
    servicio.detener();
    vi.advanceTimersByTime(60_000);
    expect(ping).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
