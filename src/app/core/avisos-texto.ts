import { AvisoApi } from './api.models';

export function textoAviso(a: AvisoApi): string {
  const quien = a.actorName || 'Alguien';
  const veces = a.count > 1 ? ` (${a.count})` : '';
  switch (a.kind) {
    case 'CONNECTION_REQUEST': return `${quien} te envió una solicitud de conexión`;
    case 'MATCH': return `${quien} aceptó tu solicitud: ¡es un match!`;
    case 'MESSAGE': return `${quien} te escribió${veces}`;
    case 'MEETUP_INVITATION': return `${quien} te invitó a un plan`;
    case 'MEETUP_REQUEST': return `${quien} quiere unirse a tu plan`;
    case 'CONFESSION_REPLY': return `Alguien respondió tu confesión${veces}`;
    case 'GAME_TURN': return `Te toca jugar con ${quien}`;
    case 'PROFILE_VIEW': return a.blurred ? `${a.actorName ?? 'Alguien'} vio tu perfil${veces}. ¿Quieres saber quién?` : `${quien} vio tu perfil${veces}`;
  }
}

export function iconoAviso(a: AvisoApi): string {
  switch (a.kind) {
    case 'CONNECTION_REQUEST': return 'person_add';
    case 'MATCH': return 'favorite';
    case 'MESSAGE': return 'chat_bubble';
    case 'MEETUP_INVITATION':
    case 'MEETUP_REQUEST': return 'event';
    case 'CONFESSION_REPLY': return 'forum';
    case 'GAME_TURN': return 'sports_esports';
    case 'PROFILE_VIEW': return 'visibility';
  }
}

export function destinoAviso(a: AvisoApi): { ruta: string[]; query?: Record<string, number> } {
  switch (a.kind) {
    case 'CONNECTION_REQUEST': return { ruta: ['/conexiones'] };
    case 'MATCH':
    case 'MESSAGE':
    case 'GAME_TURN': return a.actorId ? { ruta: ['/mensajes'], query: { con: a.actorId } } : { ruta: ['/mensajes'] };
    case 'MEETUP_INVITATION':
    case 'MEETUP_REQUEST': return { ruta: ['/planes'] };
    case 'CONFESSION_REPLY': return { ruta: ['/confesiones'] };
    case 'PROFILE_VIEW': return a.blurred ? { ruta: ['/premium'] } : a.actorId ? { ruta: ['/personas', String(a.actorId)] } : { ruta: ['/perfil'] };
  }
}
