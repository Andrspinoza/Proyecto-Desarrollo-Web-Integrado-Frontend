export interface PasoTour {
  icono: string;
  titulo: string;
  texto: string;
  ruta: string | null;
  funcion?: string;
}

export const VERSION_TOUR = 'v1';
export const LANZAMIENTO_TOUR = '2026-12-04T05:00:00Z';

export type TipoTour = 'nuevo' | 'novedades';

export function claveTour(estudianteId: number): string {
  return `quesale.tour.${VERSION_TOUR}.${estudianteId}`;
}

export function tipoDeTour(creadoEn: string | null | undefined): TipoTour {
  if (!creadoEn) return 'novedades';
  return new Date(creadoEn).getTime() < new Date(LANZAMIENTO_TOUR).getTime() ? 'novedades' : 'nuevo';
}

const NUEVO: PasoTour[] = [
  { icono: 'waving_hand', titulo: '¡Bienvenido a ¿Qué sale?!', texto: 'Te mostramos en un minuto dónde está cada cosa. Puedes saltar el tour cuando quieras.', ruta: '/descubrir' },
  { icono: 'explore', titulo: 'Descubrir', texto: 'Aquí aparecen estudiantes afines a ti, con el motivo de la afinidad. Toca «Me interesa» para enviar una solicitud o «Pasar» para ver a otra persona.', ruta: '/descubrir' },
  { icono: 'group', titulo: 'Conexiones', texto: 'Revisa las solicitudes que recibes y envías. Cuando las dos personas aceptan, es un match y pueden escribirse.', ruta: '/conexiones' },
  { icono: 'chat_bubble', titulo: 'Mensajes', texto: 'Chatea con tus conexiones en tiempo real. También puedes jugar, mandar stickers y notas de voz.', ruta: '/mensajes' },
  { icono: 'event', titulo: 'Planes', texto: 'Propón una salida para dos o una juntada grupal, social o de estudio, en tu sede o en otro lugar.', ruta: '/planes' },
  { icono: 'diversity_3', titulo: 'Comunidades', texto: 'Únete a grupos de tus intereses y conversa con más estudiantes.', ruta: '/comunidades' },
  { icono: 'storefront', titulo: 'Mercado', texto: 'Compra y vende libros, calculadoras, batas o clases con estudiantes de tu universidad.', ruta: '/mercado', funcion: 'marketplace' },
  { icono: 'forum', titulo: 'Confesiones', texto: 'Un muro anónimo de tu universidad, con moderación.', ruta: '/confesiones', funcion: 'confessions' },
  { icono: 'school', titulo: 'Académico', texto: 'Material de clases y el muro de profesores con sus reseñas.', ruta: '/academico', funcion: 'academics' },
  { icono: 'person', titulo: 'Tu perfil', texto: 'Completa tu perfil, sube una historia de 24 horas y revisa tus avisos en la campana. Si se te ocurre algo, escríbenos en «Sugerencias», al pie de la página. ¡Listo!', ruta: '/perfil' },
];

const NOVEDADES: PasoTour[] = [
  { icono: 'celebration', titulo: '¡Qué bueno tenerte de vuelta!', texto: 'Hemos añadido varias cosas desde tu última visita. Te las mostramos rápido; puedes saltar el tour cuando quieras.', ruta: null },
  { icono: 'notifications', titulo: 'Notificaciones', texto: 'La campana ahora reúne solicitudes, mensajes, planes, turnos de juego y quién vio tu perfil.', ruta: '/notificaciones' },
  { icono: 'history_toggle_off', titulo: 'Historias', texto: 'Sube una foto o un texto que dura 24 horas desde tu perfil, y mira quién la vio.', ruta: '/perfil', funcion: 'moments' },
  { icono: 'sports_esports', titulo: 'Juegos en el chat', texto: 'Michi, cuatro en línea, ajedrez y salto a la cima con tus conexiones, desde Mensajes.', ruta: '/mensajes', funcion: 'games' },
  { icono: 'event', titulo: 'Planes más fáciles', texto: 'Elige tu sede y un lugar (torre, cafetería, biblioteca) o escribe otro, y mira qué significa cada tipo de plan.', ruta: '/planes' },
  { icono: 'storefront', titulo: 'Mercado', texto: 'Publica con título libre y hashtags; el tipo se sugiere solo.', ruta: '/mercado', funcion: 'marketplace' },
  { icono: 'forum', titulo: 'Confesiones', texto: 'Un muro anónimo de tu universidad, con moderación.', ruta: '/confesiones', funcion: 'confessions' },
  { icono: 'school', titulo: 'Académico', texto: 'Material de clases y un muro de profesores con ranking y recomendados.', ruta: '/academico', funcion: 'academics' },
  { icono: 'search', titulo: 'Buscador con recientes', texto: 'Tus búsquedas recientes aparecen al tocar el buscador; puedes quitarlas cuando quieras.', ruta: '/descubrir' },
  { icono: 'lightbulb', titulo: 'Tu opinión cuenta', texto: 'Si se te ocurre algo, escríbenos en «Sugerencias», al pie de la página. ¡Gracias por volver!', ruta: null },
];

export function pasosDe(tipo: TipoTour, activa: (funcion: string) => boolean): PasoTour[] {
  return (tipo === 'nuevo' ? NUEVO : NOVEDADES).filter((p) => !p.funcion || activa(p.funcion));
}
