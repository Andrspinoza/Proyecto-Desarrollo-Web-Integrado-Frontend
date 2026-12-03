import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

export type BusquedaReciente = { tipo: 'persona'; id: number; nombre: string } | { tipo: 'texto'; texto: string };

export const MAXIMO_RECIENTES = 8;

export function claveDe(b: BusquedaReciente): string {
  return b.tipo === 'persona' ? `p${b.id}` : `t${b.texto.toLowerCase()}`;
}

export function agregarReciente(lista: BusquedaReciente[], nueva: BusquedaReciente): BusquedaReciente[] {
  const clave = claveDe(nueva);
  return [nueva, ...lista.filter((b) => claveDe(b) !== clave)].slice(0, MAXIMO_RECIENTES);
}

@Injectable({ providedIn: 'root' })
export class BusquedasRecientes {
  private readonly auth = inject(AuthService);
  readonly lista = signal<BusquedaReciente[]>([]);
  private cargadaPara: number | null = null;

  cargar(): void {
    const yo = this.auth.yo()?.id ?? null;
    if (yo === null || yo === this.cargadaPara) return;
    this.cargadaPara = yo;
    try {
      const guardada = JSON.parse(localStorage.getItem(this.clave(yo)) ?? '[]') as BusquedaReciente[];
      this.lista.set(Array.isArray(guardada) ? guardada.slice(0, MAXIMO_RECIENTES) : []);
    } catch {
      this.lista.set([]);
    }
  }

  agregar(b: BusquedaReciente): void {
    this.cargar();
    this.guardar(agregarReciente(this.lista(), b));
  }

  quitar(b: BusquedaReciente): void {
    const clave = claveDe(b);
    this.guardar(this.lista().filter((x) => claveDe(x) !== clave));
  }

  borrarTodo(): void {
    this.guardar([]);
  }

  private guardar(lista: BusquedaReciente[]): void {
    this.lista.set(lista);
    const yo = this.auth.yo()?.id;
    if (yo === undefined) return;
    try {
      localStorage.setItem(this.clave(yo), JSON.stringify(lista));
    } catch {
      return;
    }
  }

  private clave(yo: number): string {
    return `quesale.recientes.${yo}`;
  }
}
