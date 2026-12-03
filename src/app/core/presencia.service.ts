import { Injectable, inject } from '@angular/core';
import { Api } from './api.service';

@Injectable({ providedIn: 'root' })
export class PresenciaService {
  private readonly api = inject(Api);
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly alCambiarVisibilidad = () => this.ping();

  iniciar(): void {
    if (this.timer !== null) return;
    this.ping();
    document.addEventListener('visibilitychange', this.alCambiarVisibilidad);
    this.timer = setInterval(() => this.ping(), 60_000);
  }

  detener(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    document.removeEventListener('visibilitychange', this.alCambiarVisibilidad);
  }

  private ping(): void {
    if (document.visibilityState === 'visible') this.api.pingPresencia().subscribe({ error: () => undefined });
  }
}
