import { JuegoApi } from './api.models';
import { avisoDeJuego, destinosDesde, filasCuatro, formatoCuenta, historial, indicesDeTablero, nombreCasilla, pendientesDeMi, piezasAjedrez, puntajesCima, segundosRestantes, textoCima, textoEstado } from './juegos';

function juego(parcial: Partial<JuegoApi>): JuegoApi {
  return {
    id: 1,
    type: 'SUMMIT_JUMP',
    playerOneId: 1,
    playerTwoId: 2,
    status: 'ACTIVE',
    state: '-:-',
    turnPlayerId: 1,
    winnerId: null,
    legalMoves: [],
    updatedAt: '2026-12-01T12:00:00Z',
    ...parcial,
  };
}

describe('juegos', () => {
  it('lee el tablero de cuatro en línea en seis filas de siete', () => {
    const filas = filasCuatro('.'.repeat(35) + 'R......');
    expect(filas.length).toBe(6);
    expect(filas[5][0]).toBe('R');
    expect(filas[0].length).toBe(7);
  });

  it('expande el FEN en 64 casillas y nombra cada una', () => {
    const casillas = piezasAjedrez('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
    expect(casillas.length).toBe(64);
    expect(casillas[0]).toBe('r');
    expect(casillas[36]).toBe('P');
    expect(nombreCasilla(0)).toBe('a8');
    expect(nombreCasilla(36)).toBe('e4');
    expect(nombreCasilla(63)).toBe('h1');
  });

  it('el negro ve el tablero al revés', () => {
    expect(indicesDeTablero(true)[0]).toBe(0);
    expect(indicesDeTablero(false)[0]).toBe(63);
  });

  it('muestra los destinos de la pieza elegida', () => {
    expect(destinosDesde(['e2e4', 'e2e3', 'g1f3'], 'e2')).toEqual(['e4', 'e3']);
  });

  it('lee los puntajes de la cima, con guion si falta', () => {
    expect(puntajesCima('-:-')).toEqual([null, null]);
    expect(puntajesCima('1200:-')).toEqual([1200, null]);
    expect(puntajesCima('800:1300')).toEqual([800, 1300]);
  });

  it('dice de quién es el turno y quién ganó', () => {
    expect(textoEstado(juego({ type: 'TIC_TAC_TOE', turnPlayerId: 1 }), 1, 'Ana')).toBe('Te toca');
    expect(textoEstado(juego({ type: 'TIC_TAC_TOE', turnPlayerId: 2 }), 1, 'Ana')).toBe('Esperando a Ana');
    expect(textoEstado(juego({ type: 'TIC_TAC_TOE', status: 'FINISHED', winnerId: 2 }), 1, 'Ana')).toBe('Ganó Ana');
    expect(textoEstado(juego({ type: 'TIC_TAC_TOE', status: 'FINISHED', winnerId: 1 }), 1, 'Ana')).toBe('¡Ganaste!');
    expect(textoEstado(juego({ type: 'TIC_TAC_TOE', status: 'DRAW' }), 1, 'Ana')).toBe('Empate');
  });

  it('el chat muestra «te hizo llegar hasta la cima con N puntos»', () => {
    const mensaje = textoCima(juego({ state: '1200:-', turnPlayerId: 2 }), 2, 'Ana');
    expect(mensaje).toContain('Ana te hizo llegar hasta la cima con 1200 puntos');
    expect(textoCima(juego({ state: '1200:-', turnPlayerId: 2 }), 1, 'Ana')).toContain('Llegaste a 1200');
    expect(textoCima(juego({ state: '800:1300', status: 'FINISHED' }), 1, 'Ana')).toBe('Ana te hizo llegar hasta la cima con 1300 puntos y tú a Ana con 800.');
    expect(textoEstado(juego({ state: '800:1300', status: 'FINISHED', winnerId: 2 }), 1, 'Ana')).toBe('Ana te hizo saltar 1300 veces; tú, 800');
    expect(avisoDeJuego(juego({ state: '-:950', turnPlayerId: 1 }), 1, 'Ana')).toBe('Salto a la cima: Ana te hizo saltar 950 veces');
    expect(avisoDeJuego(juego({ state: '700:-', turnPlayerId: 2 }), 1, 'Ana')).toBe('Salto a la cima: Hiciste saltar a Ana 700 veces');
  });
});

describe('juegos en el chat', () => {
  const base = { id: 1, type: 'TIC_TAC_TOE' as const, playerOneId: 1, playerTwoId: 2, state: '.........', winnerId: null, legalMoves: [] };

  it('cuenta los segundos que quedan del turno y los muestra como m:ss', () => {
    const ahora = Date.parse('2026-12-03T10:00:00Z');
    expect(segundosRestantes('2026-12-03T10:02:05Z', ahora)).toBe(125);
    expect(segundosRestantes('2026-12-03T09:59:00Z', ahora)).toBe(0);
    expect(segundosRestantes(null, ahora)).toBeNull();
    expect(formatoCuenta(125)).toBe('2:05');
  });

  it('ordena el historial del más reciente al más antiguo y filtra por juego', () => {
    const lista = [
      { ...base, id: 1, status: 'FINISHED' as const, turnPlayerId: null, updatedAt: '2026-12-01T10:00:00Z' },
      { ...base, id: 2, type: 'CHESS' as const, status: 'ACTIVE' as const, turnPlayerId: 1, updatedAt: '2026-12-02T10:00:00Z' },
    ];
    expect(historial(lista, null).map((j) => j.id)).toEqual([2, 1]);
    expect(historial(lista, 'CHESS').map((j) => j.id)).toEqual([2]);
    expect(pendientesDeMi(lista, 1)).toBe(1);
    expect(pendientesDeMi(lista, 2)).toBe(0);
  });

  it('arma el aviso que se muestra dentro del chat', () => {
    expect(avisoDeJuego({ ...base, status: 'ACTIVE', turnPlayerId: 1, updatedAt: '' }, 1, 'Ana')).toBe('Michi: te toca');
    expect(avisoDeJuego({ ...base, status: 'ACTIVE', turnPlayerId: 2, updatedAt: '' }, 1, 'Ana')).toBe('Michi: esperando a Ana');
    expect(avisoDeJuego({ ...base, status: 'FINISHED', turnPlayerId: null, winnerId: 2, updatedAt: '' }, 1, 'Ana')).toBe('Michi: ganó Ana');
  });
});
