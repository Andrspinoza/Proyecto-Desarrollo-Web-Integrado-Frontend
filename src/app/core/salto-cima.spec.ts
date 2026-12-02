import { ALTO, ANCHO, IMPULSO_BURBUJA, MAX_SALTO, MotorCima, anchoPlataforma, brechaMaxima, nivelDe, semilla } from './salto-cima';

function correr(motor: MotorCima, segundos: number, direccion = 0, vacio = false): void {
  for (let t = 0; t < segundos; t += 1 / 60) {
    if (vacio) motor.plataformas = [];
    motor.paso(1 / 60, direccion);
  }
}

describe('salto a la cima', () => {
  it('la dificultad sube con el puntaje sin pasar nunca lo que alcanza un salto', () => {
    expect(brechaMaxima(nivelDe(0))).toBeLessThan(brechaMaxima(nivelDe(1500)));
    expect(brechaMaxima(nivelDe(1_000_000))).toBeLessThan(MAX_SALTO);
    expect(anchoPlataforma(nivelDe(0))).toBeGreaterThan(anchoPlataforma(nivelDe(3000)));
    expect(anchoPlataforma(nivelDe(1_000_000))).toBeGreaterThanOrEqual(52);
  });

  it('el generador con la misma semilla produce el mismo mundo', () => {
    const a = semilla(7);
    const b = semilla(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    const uno = new MotorCima(5);
    const dos = new MotorCima(5);
    expect(uno.plataformas.map((p) => p.y)).toEqual(dos.plataformas.map((p) => p.y));
  });

  it('las plataformas siempre se pueden alcanzar: ninguna brecha pasa el salto máximo', () => {
    const motor = new MotorCima(11);
    const alturas = motor.plataformas.map((p) => p.y).sort((x, y) => x - y);
    for (let i = 1; i < alturas.length; i++) expect(alturas[i] - alturas[i - 1]).toBeLessThan(MAX_SALTO);
  });

  it('rebota al caer sobre una plataforma y sube', () => {
    const motor = new MotorCima(3);
    motor.plataformas = [{ x: 0, y: 100, ancho: ANCHO, tipo: 'fija', velocidad: 0, rota: false }];
    motor.y = 110;
    motor.vy = -300;
    motor.paso(0.05, 0);

    expect(motor.vy).toBeGreaterThan(0);
    expect(motor.vivo).toBe(true);
  });

  it('una burbuja impulsa más alto que un salto normal y se gasta', () => {
    const motor = new MotorCima(3);
    motor.plataformas = [];
    motor.burbujas = [{ x: motor.x, y: motor.y + 22, usada: false }];
    motor.paso(1 / 60, 0);

    expect(motor.vy).toBeGreaterThan(IMPULSO_BURBUJA - 100);
    expect(motor.burbujas.length).toBe(0);
  });

  it('una plataforma frágil se rompe tras el primer rebote', () => {
    const motor = new MotorCima(3);
    const frágil = { x: 0, y: 100, ancho: ANCHO, tipo: 'fragil' as const, velocidad: 0, rota: false };
    motor.plataformas = [frágil];
    motor.y = 105;
    motor.vy = -200;
    motor.paso(0.05, 0);

    expect(frágil.rota).toBe(true);
  });

  it('si cae por debajo de la pantalla el juego termina y el puntaje no baja', () => {
    const motor = new MotorCima(3);
    motor.plataformas = [];
    correr(motor, 1.2, 0, true);
    const alcanzado = motor.puntaje;
    correr(motor, 3, 0, true);

    expect(motor.vivo).toBe(false);
    expect(motor.puntaje).toBe(alcanzado);
    expect(alcanzado).toBeGreaterThan(0);
  });

  it('da la vuelta por los costados de la pantalla', () => {
    const motor = new MotorCima(3);
    motor.x = 1;
    motor.paso(0.2, -1);

    expect(motor.x).toBeGreaterThan(ANCHO / 2);
    expect(ALTO).toBeGreaterThan(0);
  });
});
