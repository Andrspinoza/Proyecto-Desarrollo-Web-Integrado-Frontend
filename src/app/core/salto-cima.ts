export const ANCHO = 360;
export const ALTO = 600;
export const GRAVEDAD = 1800;
export const SALTO = 900;
export const IMPULSO_BURBUJA = 1500;
export const RADIO = 22;
export const ALTO_PLATAFORMA = 12;
export const RADIO_BURBUJA = 16;
export const MAX_SALTO = (SALTO * SALTO) / (2 * GRAVEDAD);

export interface Plataforma {
  x: number;
  y: number;
  ancho: number;
  tipo: 'fija' | 'movil' | 'fragil';
  velocidad: number;
  rota: boolean;
}

export interface Burbuja {
  x: number;
  y: number;
  usada: boolean;
}

export function nivelDe(puntaje: number): number {
  return Math.floor(puntaje / 150);
}

export function brechaMaxima(nivel: number): number {
  return Math.min(80 + nivel * 12, 190);
}

export function anchoPlataforma(nivel: number): number {
  return Math.max(92 - nivel * 4, 52);
}

export function semilla(valor: number): () => number {
  let estado = valor >>> 0 || 1;
  return () => {
    estado ^= estado << 13;
    estado >>>= 0;
    estado ^= estado >>> 17;
    estado ^= estado << 5;
    estado >>>= 0;
    return estado / 4294967296;
  };
}

export class MotorCima {
  x = ANCHO / 2;
  y = 40;
  vx = 0;
  vy = SALTO;
  camara = 0;
  puntaje = 0;
  vivo = true;
  plataformas: Plataforma[] = [{ x: ANCHO / 2 - 60, y: 0, ancho: 120, tipo: 'fija', velocidad: 0, rota: false }];
  burbujas: Burbuja[] = [];
  private ultimaAltura = 0;
  private readonly azar: () => number;

  constructor(valorSemilla: number) {
    this.azar = semilla(valorSemilla);
    this.generar();
  }

  nivel(): number {
    return nivelDe(this.puntaje);
  }

  paso(dt: number, direccion: number): void {
    if (!this.vivo) return;
    this.vx = direccion * 320;
    this.x += this.vx * dt;
    if (this.x < -RADIO) this.x = ANCHO + RADIO;
    if (this.x > ANCHO + RADIO) this.x = -RADIO;
    for (const p of this.plataformas) {
      if (p.tipo === 'movil') {
        p.x += p.velocidad * dt;
        if (p.x < 0 || p.x + p.ancho > ANCHO) p.velocidad = -p.velocidad;
      }
    }
    const antes = this.y;
    this.vy -= GRAVEDAD * dt;
    this.y += this.vy * dt;
    if (this.vy < 0) this.aterrizar(antes);
    this.tomarBurbujas();
    this.puntaje = Math.max(this.puntaje, Math.floor(this.y / 10));
    const tope = this.camara + ALTO * 0.55;
    if (this.y > tope) this.camara = this.y - ALTO * 0.55;
    this.generar();
    this.plataformas = this.plataformas.filter((p) => p.y > this.camara - 80 && !p.rota);
    this.burbujas = this.burbujas.filter((b) => b.y > this.camara - 80 && !b.usada);
    if (this.y < this.camara - RADIO) this.vivo = false;
  }

  private aterrizar(antes: number): void {
    for (const p of this.plataformas) {
      if (p.rota) continue;
      const cruza = antes >= p.y && this.y <= p.y;
      const encima = this.x + RADIO * 0.6 >= p.x && this.x - RADIO * 0.6 <= p.x + p.ancho;
      if (cruza && encima) {
        this.y = p.y;
        this.vy = SALTO;
        if (p.tipo === 'fragil') p.rota = true;
        return;
      }
    }
  }

  private tomarBurbujas(): void {
    for (const b of this.burbujas) {
      if (b.usada) continue;
      const cerca = Math.hypot(b.x - this.x, b.y - (this.y + RADIO)) < RADIO + RADIO_BURBUJA;
      if (cerca) {
        b.usada = true;
        this.vy = IMPULSO_BURBUJA;
      }
    }
  }

  private generar(): void {
    while (this.ultimaAltura < this.camara + ALTO * 2) {
      const nivel = nivelDe(Math.floor(this.ultimaAltura / 10));
      const maxima = brechaMaxima(nivel);
      this.ultimaAltura += 60 + this.azar() * (maxima - 60);
      const ancho = anchoPlataforma(nivel);
      const x = this.azar() * (ANCHO - ancho);
      const tirada = this.azar();
      const tipo: Plataforma['tipo'] = nivel >= 4 && tirada < 0.2 ? 'fragil' : nivel >= 2 && tirada < 0.45 ? 'movil' : 'fija';
      this.plataformas.push({ x, y: this.ultimaAltura, ancho, tipo, velocidad: tipo === 'movil' ? 60 + nivel * 8 : 0, rota: false });
      if (this.azar() < 0.07) this.burbujas.push({ x: x + ancho / 2, y: this.ultimaAltura + 70, usada: false });
    }
  }
}
