import { Injectable, signal } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { Subject } from 'rxjs';
import { AvisoMatch, EventoChatExtraApi, JuegoApi, MensajeApi, MensajeBorradoApi, MensajeComunidadApi } from './api.models';

@Injectable({ providedIn: 'root' })
export class TiempoReal {
  private cliente: Client | null = null;
  readonly mensajes = new Subject<MensajeApi>();
  readonly matches = new Subject<AvisoMatch>();
  readonly mensajesComunidad = new Subject<MensajeComunidadApi>();
  readonly juegos = new Subject<JuegoApi>();
  readonly avisos = new Subject<{ kind: string; unread: number }>();
  readonly borrados = new Subject<MensajeBorradoApi>();
  readonly chatExtras = new Subject<EventoChatExtraApi>();
  readonly conectado = signal(false);

  conectar(token: string): void {
    if (this.cliente !== null) return;
    const protocolo = location.protocol === 'https:' ? 'wss' : 'ws';
    const cliente = new Client({
      brokerURL: `${protocolo}://${location.host}/ws`,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 6000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      onConnect: () => {
        this.conectado.set(true);
        cliente.subscribe('/user/queue/messages', (marco) => this.mensajes.next(JSON.parse(marco.body) as MensajeApi));
        cliente.subscribe('/user/queue/matches', (marco) => this.matches.next(JSON.parse(marco.body) as AvisoMatch));
        cliente.subscribe('/user/queue/chat-extras', (marco) => this.chatExtras.next(JSON.parse(marco.body) as EventoChatExtraApi));
        cliente.subscribe('/user/queue/notifications', (marco) => this.avisos.next(JSON.parse(marco.body) as { kind: string; unread: number }));
        cliente.subscribe('/user/queue/message-deletions', (marco) => this.borrados.next(JSON.parse(marco.body) as MensajeBorradoApi));
        cliente.subscribe('/user/queue/games', (marco) => this.juegos.next(JSON.parse(marco.body) as JuegoApi));
        cliente.subscribe('/user/queue/communities', (marco) => this.mensajesComunidad.next(JSON.parse(marco.body) as MensajeComunidadApi));
      },
      onWebSocketClose: () => this.conectado.set(false),
    });
    this.cliente = cliente;
    cliente.activate();
  }

  desconectar(): void {
    const cliente = this.cliente;
    this.cliente = null;
    this.conectado.set(false);
    if (cliente !== null) void cliente.deactivate();
  }
}
