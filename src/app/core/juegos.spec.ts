import { JuegoApi } from './api.models';
import { destinosDesde, filasCuatro, indicesDeTablero, nombreCasilla, piezasAjedrez, puntajesCima, textoCima, textoEstado } from './juegos';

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
    expect(textoEstado(juego({ turnPlayerId: 1 }), 1, 'Ana')).toBe('Te toca');
    expect(textoEstado(juego({ turnPlayerId: 2 }), 1, 'Ana')).toBe('Esperando a Ana');
    expect(textoEstado(juego({ status: 'FINISHED', winnerId: 2 }), 1, 'Ana')).toBe('Ganó Ana');
    expect(textoEstado(juego({ status: 'FINISHED', winnerId: 1 }), 1, 'Ana')).toBe('¡Ganaste!');
    expect(textoEstado(juego({ status: 'DRAW' }), 1, 'Ana')).toBe('Empate');
  });

  it('el chat muestra «te hizo llegar hasta la cima con N puntos»', () => {
    const mensaje = textoCima(juego({ state: '1200:-', turnPlayerId: 2 }), 2, 'Ana');
    expect(mensaje).toContain('Ana te hizo llegar hasta la cima con 1200 puntos');
    expect(textoCima(juego({ state: '1200:-', turnPlayerId: 2 }), 1, 'Ana')).toContain('Llegaste a 1200');
    expect(textoCima(juego({ state: '800:1300', status: 'FINISHED' }), 1, 'Ana')).toBe('Tú 800 puntos, Ana 1300 puntos.');
  });
});
