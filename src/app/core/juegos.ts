import { JuegoApi, TipoJuego } from './api.models';

export const NOMBRES_JUEGO: Record<TipoJuego, string> = {
  TIC_TAC_TOE: 'Michi',
  CONNECT_FOUR: 'Cuatro en línea',
  CHESS: 'Ajedrez',
  SUMMIT_JUMP: 'Salto a la cima',
};

export const ICONOS_JUEGO: Record<TipoJuego, string> = {
  TIC_TAC_TOE: 'grid_3x3',
  CONNECT_FOUR: 'view_column',
  CHESS: 'extension',
  SUMMIT_JUMP: 'rocket_launch',
};

export const TIPOS_JUEGO: TipoJuego[] = ['TIC_TAC_TOE', 'CONNECT_FOUR', 'CHESS', 'SUMMIT_JUMP'];

export const SIMBOLOS_PIEZA: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export function celdasMichi(estado: string): string[] {
  return estado.split('');
}

export function filasCuatro(estado: string): string[][] {
  const filas: string[][] = [];
  for (let r = 0; r < 6; r++) filas.push(estado.slice(r * 7, r * 7 + 7).split(''));
  return filas;
}

export function piezasAjedrez(fen: string): string[] {
  const casillas: string[] = [];
  for (const caracter of fen.split(' ')[0]) {
    if (caracter === '/') continue;
    if (/\d/.test(caracter)) for (let i = 0; i < Number(caracter); i++) casillas.push('.');
    else casillas.push(caracter);
  }
  return casillas;
}

export function nombreCasilla(indice: number): string {
  return 'abcdefgh'[indice % 8] + String(8 - Math.floor(indice / 8));
}

export function indicesDeTablero(desdeBlancas: boolean): number[] {
  const indices = Array.from({ length: 64 }, (_, i) => i);
  return desdeBlancas ? indices : indices.reverse();
}

export function destinosDesde(jugadas: string[], origen: string): string[] {
  return jugadas.filter((j) => j.startsWith(origen)).map((j) => j.slice(2, 4));
}

export function puntajesCima(estado: string): [number | null, number | null] {
  const [uno, dos] = estado.split(':');
  const leer = (t: string | undefined) => (t === undefined || t === '-' ? null : Number(t));
  return [leer(uno), leer(dos)];
}

function saltosCima(juego: JuegoApi, yo: number, otro: string): string {
  const [uno, dos] = puntajesCima(juego.state);
  const mio = juego.playerOneId === yo ? uno : dos;
  const suyo = juego.playerOneId === yo ? dos : uno;
  if (juego.status !== 'ACTIVE' && mio !== null && suyo !== null) return `${otro} te hizo saltar ${suyo} veces; tú, ${mio}`;
  if (suyo !== null) return `${otro} te hizo saltar ${suyo} veces`;
  if (mio !== null) return `Hiciste saltar a ${otro} ${mio} veces`;
  return juego.turnPlayerId === yo ? 'Te toca saltar' : `Esperando a ${otro}`;
}

export function textoEstado(juego: JuegoApi, yo: number, otro: string): string {
  if (juego.type === 'SUMMIT_JUMP') return saltosCima(juego, yo, otro);
  if (juego.status === 'DRAW') return 'Empate';
  if (juego.status === 'FINISHED') return juego.winnerId === yo ? '¡Ganaste!' : `Ganó ${otro}`;
  return juego.turnPlayerId === yo ? 'Te toca' : `Esperando a ${otro}`;
}

export function textoCima(juego: JuegoApi, yo: number, otro: string): string {
  const [uno, dos] = puntajesCima(juego.state);
  const mio = juego.playerOneId === yo ? uno : dos;
  const suyo = juego.playerOneId === yo ? dos : uno;
  if (suyo !== null && juego.status === 'ACTIVE') return `${otro} te hizo llegar hasta la cima con ${suyo} puntos. ¿Lo superas?`;
  if (mio !== null && juego.status === 'ACTIVE') return `Llegaste a ${mio} puntos. Esperando a ${otro}.`;
  if (mio !== null && suyo !== null) return `${otro} te hizo llegar hasta la cima con ${suyo} puntos y tú a ${otro} con ${mio}.`;
  return 'Nadie ha subido todavía.';
}

export function segundosRestantes(plazo: string | null | undefined, ahora: number): number | null {
  if (!plazo) return null;
  return Math.max(0, Math.floor((new Date(plazo).getTime() - ahora) / 1000));
}

export function formatoCuenta(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function historial(lista: JuegoApi[], tipo: TipoJuego | null): JuegoApi[] {
  return lista.filter((j) => tipo === null || j.type === tipo).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function pendientesDeMi(lista: JuegoApi[], yo: number): number {
  return lista.filter((j) => j.status === 'ACTIVE' && j.turnPlayerId === yo).length;
}

export function avisoDeJuego(juego: JuegoApi, yo: number, otro: string): string {
  const nombre = NOMBRES_JUEGO[juego.type];
  if (juego.type === 'SUMMIT_JUMP') return `${nombre}: ${saltosCima(juego, yo, otro)}`;
  if (juego.status === 'DRAW') return `${nombre}: empate`;
  if (juego.status === 'FINISHED') return juego.winnerId === yo ? `${nombre}: ¡ganaste!` : `${nombre}: ganó ${otro}`;
  return juego.turnPlayerId === yo ? `${nombre}: te toca` : `${nombre}: esperando a ${otro}`;
}
