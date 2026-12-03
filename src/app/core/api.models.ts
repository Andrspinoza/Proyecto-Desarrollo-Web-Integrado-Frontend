export type Genero = 'MALE' | 'FEMALE' | 'OTHER' | 'UNDISCLOSED';
export type Visibilidad = 'PUBLIC' | 'PRIVATE';
export type Preferencia = 'MALE' | 'FEMALE' | 'EVERYONE';
export type CercaniaSede = 'SAME_CAMPUS' | 'SAME_ZONE' | 'SAME_CITY' | 'NONE';
export type EstadoConexion = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface Universidad {
  id: number;
  name: string;
  emailDomain: string;
  active: boolean;
}

export interface ItemCatalogo {
  id: number;
  name: string;
}

export interface PerfilApi {
  career: string;
  cycle: number;
  description: string | null;
  visibility: Visibilidad | null;
  interestIds: number[];
  skillIds: number[];
  gender: Genero | null;
  age: number | null;
  campus: string | null;
  birthDate: string | null;
  interestedIn?: Preferencia | null;
}

export interface EstudianteApi {
  id: number;
  recordId: string | null;
  universityId: number | null;
  email: string | null;
  firstName: string;
  lastName: string;
  createdAt: string | null;
  profile: PerfilApi | null;
  photoUrl: string | null;
  galleryUrls?: string[];
}

export interface PerfilDatos {
  career: string;
  cycle: number;
  description: string;
  visibility: Visibilidad;
  gender: Genero;
  birthDate: string | null;
  campus: string;
  interestIds: number[];
  skillIds: number[];
  interestedIn: Preferencia;
}

export interface Recomendacion {
  id: number;
  universityId: number;
  sameUniversity: boolean;
  firstName: string;
  lastName: string;
  age: number | null;
  gender: Genero | null;
  career: string;
  cycle: number;
  campus: string | null;
  description: string | null;
  affinityPercent: number;
  sharedInterests: string[];
  sharedSkills: string[];
  sameCareer: boolean;
  sameCampus: boolean;
  cycleDifference: number;
  relatedCareerArea?: string | null;
  campusProximity?: CercaniaSede;
  interests: string[];
  photoUrl: string | null;
}

export interface ResumenEstudiante {
  id: number;
  firstName: string;
  lastName: string;
}

export interface SesionApi {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  studentId: number;
}

export interface ConexionApi {
  id: number;
  requesterId: number;
  recipientId: number;
  status: EstadoConexion;
  createdAt: string;
  respondedAt: string | null;
}

export interface MensajeApi {
  id: number;
  senderId: number;
  recipientId: number;
  content: string;
  sentAt: string;
  deleted?: boolean;
}

export interface MensajeBorradoApi {
  messageId: number;
  senderId: number;
  recipientId: number;
  leavesTrace: boolean;
}

export interface AvisoMatch {
  connectionId: number;
  matchedStudentId: number;
  matchedFirstName: string | null;
  matchedAt: string;
}

export interface BloqueoApi {
  id: number;
  blockerId: number;
  blockedId: number;
  createdAt: string;
}

export type TipoMeetup = 'ACADEMIC' | 'SOCIAL';
export type EstadoMeetup = 'SCHEDULED' | 'CANCELLED' | 'FINISHED';
export type EstadoParticipacion = 'REQUESTED' | 'INVITED' | 'CONFIRMED' | 'DECLINED' | 'WITHDRAWN';

export interface LugarApi {
  name: string;
  address: string;
  district: string;
}

export interface ParticipacionApi {
  id: number;
  studentId: number;
  status: EstadoParticipacion;
  registeredAt: string;
}

export interface MeetupApi {
  id: number;
  organizerId: number;
  universityId: number;
  title: string;
  description: string | null;
  type: TipoMeetup;
  visibility: Visibilidad;
  scheduledAt: string;
  place: LugarApi;
  capacity: number;
  status: EstadoMeetup;
  availableSpots: number;
  participations: ParticipacionApi[];
}

export interface MeetupDatos {
  title: string;
  description: string;
  type: TipoMeetup;
  visibility: Visibilidad;
  scheduledAt: string;
  place: LugarApi;
  capacity: number;
}

export interface ComunidadApi {
  id: number;
  universityId: number;
  name: string;
  description: string | null;
  creatorId: number;
  memberCount: number;
  createdAt: string;
}

export interface MiembroComunidadApi {
  studentId: number;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

export interface MensajeComunidadApi {
  id: number;
  communityId: number;
  authorId: number;
  content: string;
  sentAt: string;
}

export interface PublicacionApi {
  id: number;
  communityId: number;
  authorId: number;
  content: string;
  createdAt: string;
}

export type PlanId = 'FREE' | 'CAMPUS' | 'CAMPUS_PRO';

export interface PlanApi {
  plan: PlanId;
  monthlyPrice: number;
  dailyConnectionRequests: number;
  dailyMeetupRequests: number;
  activeOrganizedMeetups: number;
  seesWhoLikesYou: boolean;
  available?: boolean;
}

export interface ConfigPagosApi {
  enabled: boolean;
  publicKey: string | null;
}

export interface VisitanteApi {
  studentId: number;
  times: number;
  lastViewedAt: string;
}

export interface VisitantesApi {
  people: number;
  total: number;
  locked: boolean;
  visitors: VisitanteApi[];
  hints?: PistaVisitaApi[];
}

export interface PistaVisitaApi {
  initial: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'UNDISCLOSED' | null;
  sameUniversity: boolean;
  lastViewedAt: string;
}

export interface SuscripcionApi {
  autoRenew?: boolean;
  studentId: number;
  plan: PlanApi;
  startedAt: string | null;
  endsAt: string | null;
}

export interface AdmiradorApi {
  connectionId: number;
  studentId: number;
  firstName: string | null;
  requestedAt: string;
}

export interface AdmiradoresApi {
  count: number;
  unlocked: boolean;
  teaserUrls: string[];
  admirers: AdmiradorApi[];
}

export interface MomentoApi {
  id: number;
  authorId: number;
  authorName: string;
  authorPhotoUrl: string | null;
  text: string | null;
  photoUrl: string | null;
  createdAt: string;
  expiresAt: string;
  mine: boolean;
  fromConnection: boolean;
  seenByMe: boolean;
}

export interface MomentoVisitanteApi {
  studentId: number;
  name: string;
  photoUrl: string | null;
  times: number;
  lastViewedAt: string;
}

export interface MomentoVisitantesApi {
  people: number;
  total: number;
  viewers: MomentoVisitanteApi[];
}

export type TipoJuego = 'TIC_TAC_TOE' | 'CONNECT_FOUR' | 'CHESS' | 'SUMMIT_JUMP';

export interface JuegoApi {
  id: number;
  type: TipoJuego;
  playerOneId: number;
  playerTwoId: number;
  status: 'ACTIVE' | 'FINISHED' | 'DRAW';
  state: string;
  turnPlayerId: number | null;
  winnerId: number | null;
  legalMoves: string[];
  updatedAt: string;
  turnDeadline?: string | null;
}

export type CategoriaMercado = 'BOOK' | 'CALCULATOR' | 'LAB_COAT' | 'ROOM' | 'CLASS';
export type MotivoReporte = 'SCAM' | 'PROHIBITED_ITEM' | 'INAPPROPRIATE' | 'SPAM' | 'OTHER';

export interface PublicacionMercadoApi {
  id: number;
  sellerId: number;
  sellerName: string;
  category: CategoriaMercado;
  title: string;
  description: string;
  priceCents: number;
  status: 'ACTIVE' | 'SOLD' | 'REMOVED' | 'HIDDEN';
  mine: boolean;
  createdAt: string;
  tags: string[];
  photoUrls?: string[];
}

export interface PresenciaApi {
  studentId: number;
  online: boolean;
  lastSeenAt: string | null;
}

export type MotivoConfesion = 'HARASSMENT' | 'HATE' | 'PRIVATE_INFO' | 'SEXUAL' | 'SELF_HARM' | 'SPAM' | 'OTHER';

export interface ConfesionApi {
  id: number;
  text: string;
  createdAt: string;
  replyCount: number;
  mine: boolean;
}

export interface RespuestaConfesionApi {
  id: number;
  text: string;
  createdAt: string;
  revealedName: string | null;
  mine: boolean;
}

export interface ConfesionDetalleApi {
  confession: ConfesionApi;
  replies: RespuestaConfesionApi[];
}

export type TipoMedio = 'STICKER' | 'VOICE' | 'PHOTO_ONCE';

export interface MedioChatApi {
  id: number;
  senderId: number;
  recipientId: number;
  kind: TipoMedio;
  stickerCode: string | null;
  seen: boolean;
  mine: boolean;
  createdAt: string;
}

export type ObjetivoReaccion = 'MESSAGE' | 'MEDIA';

export interface ReaccionApi {
  target: ObjetivoReaccion;
  targetId: number;
  reactorId: number;
  emoji: string | null;
}

export interface EventoChatExtraApi {
  type: 'MEDIA' | 'REACTION';
  media: MedioChatApi | null;
  reaction: ReaccionApi | null;
}

export type TipoMaterial = 'NOTES' | 'SUMMARY' | 'SLIDES' | 'PRACTICE' | 'OTHER';
export type MotivoAcademico = 'WRONG_INFO' | 'OFFENSIVE' | 'PRIVATE_INFO' | 'CHEATING' | 'SPAM' | 'OTHER';

export interface ItemAcademicoApi {
  id: number;
  name: string;
}

export interface MaterialApi {
  id: number;
  courseId: number;
  courseName: string | null;
  professorId: number | null;
  professorName: string | null;
  kind: TipoMaterial;
  title: string;
  description: string;
  contentType: string;
  mine: boolean;
  createdAt: string;
}

export interface ResenaApi {
  id: number;
  rating: number;
  difficulty: number;
  text: string;
  courseName: string | null;
  mine: boolean;
  createdAt: string;
}

export type OrdenRanking = 'BEST' | 'EASIEST';

export interface ProfesorRankingApi {
  id: number;
  name: string;
  averageRating: number;
  averageDifficulty: number;
  reviewCount: number;
  recommended: boolean;
}

export interface ProfesorDetalleApi {
  id: number;
  name: string;
  averageRating: number;
  averageDifficulty: number;
  reviewCount: number;
  reviews: ResenaApi[];
}

export interface EliminacionApi {
  pending: boolean;
  scheduledFor: string | null;
}

export interface EdadApi {
  birthDate: string | null;
  missing: boolean;
  minor: boolean;
}

export interface TerminosApi {
  currentVersion: string;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  mustAccept: boolean;
}

export type TipoAviso = 'CONNECTION_REQUEST' | 'MATCH' | 'MESSAGE' | 'MEETUP_INVITATION' | 'MEETUP_REQUEST' | 'CONFESSION_REPLY' | 'GAME_TURN' | 'PROFILE_VIEW';

export interface AvisoApi {
  id: number;
  kind: TipoAviso;
  actorId: number | null;
  actorName: string | null;
  actorPhotoKey: string | null;
  blurred: boolean;
  referenceId: number | null;
  count: number;
  read: boolean;
  createdAt: string;
}

export interface BandejaApi {
  unread: number;
  items: AvisoApi[];
}
