import { Injectable, inject, signal } from '@angular/core';
import { catchError, of, switchMap, tap } from 'rxjs';
import { MomentoApi } from './api.models';
import { Api } from './api.service';
import { Funciones } from './funciones.service';

export const LADO_MAXIMO_MOMENTO = 1080;
export const MAX_TEXTO_MOMENTO = 280;

export type EstadoHistoria = 'ninguna' | 'nueva' | 'vista';

export function ladoReducido(ancho: number, alto: number, maximo = LADO_MAXIMO_MOMENTO): { ancho: number; alto: number } {
  const mayor = Math.max(ancho, alto);
  if (mayor <= maximo) return { ancho, alto };
  const razon = maximo / mayor;
  return { ancho: Math.round(ancho * razon), alto: Math.round(alto * razon) };
}

export function horasRestantes(vence: string, ahora: number): number {
  const ms = new Date(vence).getTime() - ahora;
  return ms <= 0 ? 0 : Math.ceil(ms / 3_600_000);
}

export function estadoDe(momentos: MomentoApi[]): EstadoHistoria {
  if (momentos.length === 0) return 'ninguna';
  return momentos.some((m) => !m.seenByMe) ? 'nueva' : 'vista';
}

export async function reducirImagen(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const { ancho, alto } = ladoReducido(imagen.width, imagen.height);
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const contexto = lienzo.getContext('2d');
  if (contexto === null) throw new Error('canvas');
  contexto.drawImage(imagen, 0, 0, ancho, alto);
  return new Promise((resolver, rechazar) => {
    lienzo.toBlob((blob) => (blob ? resolver(blob) : rechazar(new Error('blob'))), 'image/jpeg', 0.82);
  });
}

@Injectable({ providedIn: 'root' })
export class Momentos {
  private readonly api = inject(Api);
  private readonly funciones = inject(Funciones);
  readonly lista = signal<MomentoApi[]>([]);

  activos(): boolean {
    return this.funciones.activa('moments');
  }

  cargar(): void {
    if (!this.activos()) return;
    this.api.momentos().pipe(catchError(() => of([] as MomentoApi[]))).subscribe((l) => this.lista.set(l));
  }

  de(autorId: number): MomentoApi[] {
    return this.lista().filter((m) => m.authorId === autorId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  estado(autorId: number): EstadoHistoria {
    return estadoDe(this.de(autorId));
  }

  publicar(texto: string, foto: Blob | null) {
    return this.api.publicarMomento(texto, foto).pipe(tap(() => this.cargar()));
  }

  borrar(id: number) {
    return this.api.borrarMomento(id).pipe(tap(() => this.lista.update((l) => l.filter((m) => m.id !== id))));
  }

  ver(momento: MomentoApi) {
    if (momento.mine) return of(undefined);
    return this.api.verMomento(momento.id).pipe(
      tap(() => this.lista.update((l) => l.map((m) => (m.id === momento.id ? { ...m, seenByMe: true } : m)))),
      switchMap(() => of(undefined)),
      catchError(() => of(undefined)),
    );
  }
}
