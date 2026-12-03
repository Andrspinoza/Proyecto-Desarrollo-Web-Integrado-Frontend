import { ReclamoApi, ReclamoRegistrado } from './reclamaciones';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdmiradoresApi,
  EliminacionApi,
  EdadApi,
  TerminosApi,
  BloqueoApi,
  ComunidadApi,
  ConfigPagosApi,
  VisitantesApi,
  MensajeComunidadApi,
  MiembroComunidadApi,
  ConexionApi,
  EstudianteApi,
  CategoriaMercado,
  EventoChatExtraApi,
  ItemAcademicoApi,
  BandejaApi,
  ItemCatalogo,
  MaterialApi,
  MotivoAcademico,
  OrdenRanking,
  ProfesorDetalleApi,
  ProfesorRankingApi,
  TipoMaterial,
  MedioChatApi,
  ObjetivoReaccion,
  ReaccionApi,
  MotivoReporte,
  PublicacionMercadoApi,
  PresenciaApi,
  ConfesionApi,
  ConfesionDetalleApi,
  MotivoConfesion,
  JuegoApi,
  TipoJuego,
  MomentoApi,
  MomentoVisitantesApi,
  MeetupApi,
  MeetupDatos,
  MensajeApi,
  ParticipacionApi,
  PerfilDatos,
  PlanApi,
  PlanId,
  PublicacionApi,
  Recomendacion,
  ResumenEstudiante,
  SesionApi,
  SuscripcionApi,
  Universidad,
} from './api.models';

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  enviarSugerencia(text: string): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.base}/suggestions`, { text });
  }

  registrarReclamo(hoja: ReclamoApi): Observable<ReclamoRegistrado> {
    return this.http.post<ReclamoRegistrado>(`${this.base}/complaints`, hoja);
  }

  universidades(): Observable<Universidad[]> {
    return this.http.get<Universidad[]>(`${this.base}/universities`);
  }

  pingPresencia(): Observable<void> {
    return this.http.post<void>(`${this.base}/presence/ping`, {});
  }

  presencias(ids: number[]): Observable<PresenciaApi[]> {
    return this.http.get<PresenciaApi[]>(`${this.base}/presence`, { params: new HttpParams().set('ids', ids.join(',')) });
  }

  registrar(datos: { universityId: number; email: string; password: string; firstName: string; lastName: string; birthDate: string; acceptedTerms: boolean }): Observable<{ studentId: number; message: string }> {
    return this.http.post<{ studentId: number; message: string }>(`${this.base}/auth/register`, datos);
  }

  iniciarSesion(email: string, password: string): Observable<SesionApi> {
    return this.http.post<SesionApi>(`${this.base}/auth/login`, { email, password });
  }

  reenviarVerificacion(email: string, password: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/resend-verification`, { email, password });
  }

  confirmarCorreo(email: string, code: string): Observable<unknown> {
    return this.http.post(`${this.base}/email-verifications/confirm`, { email, code });
  }

  olvideMiClave(email: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/forgot-password`, { email });
  }

  restablecerClave(token: string, password: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/reset-password`, { token, password });
  }

  yo(): Observable<EstudianteApi> {
    return this.http.get<EstudianteApi>(`${this.base}/students/me`);
  }

  estudiante(id: number): Observable<EstudianteApi> {
    return this.http.get<EstudianteApi>(`${this.base}/students/${id}`);
  }

  guardarPerfil(datos: PerfilDatos): Observable<EstudianteApi> {
    return this.http.put<EstudianteApi>(`${this.base}/students/me/profile`, datos);
  }

  subirFoto(archivo: Blob): Observable<{ photoUrl: string }> {
    const formulario = new FormData();
    formulario.append('file', archivo, 'foto.jpg');
    return this.http.put<{ photoUrl: string }>(`${this.base}/students/me/photo`, formulario);
  }

  agregarFotoGaleria(archivo: Blob): Observable<{ photoUrl: string }> {
    const formulario = new FormData();
    formulario.append('file', archivo, 'foto.jpg');
    return this.http.post<{ photoUrl: string }>(`${this.base}/students/me/gallery`, formulario);
  }

  quitarFotoGaleria(clave: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/students/me/gallery/${encodeURIComponent(clave)}`);
  }

  quitarFoto(): Observable<void> {
    return this.http.delete<void>(`${this.base}/students/me/photo`);
  }

  intereses(): Observable<ItemCatalogo[]> {
    return this.http.get<ItemCatalogo[]>(`${this.base}/interests`);
  }

  habilidades(): Observable<ItemCatalogo[]> {
    return this.http.get<ItemCatalogo[]>(`${this.base}/skills`);
  }

  recomendaciones(limite = 30): Observable<Recomendacion[]> {
    return this.http.get<Recomendacion[]>(`${this.base}/students/recommendations`, { params: new HttpParams().set('limit', limite) });
  }

  buscar(texto: string): Observable<ResumenEstudiante[]> {
    return this.http.get<ResumenEstudiante[]>(`${this.base}/students/discover`, { params: new HttpParams().set('q', texto) });
  }

  conexiones(): Observable<ConexionApi[]> {
    return this.http.get<ConexionApi[]>(`${this.base}/connections`);
  }

  recibidas(): Observable<ConexionApi[]> {
    return this.http.get<ConexionApi[]>(`${this.base}/connections/received`).pipe(
      catchError((e: unknown) => (e instanceof HttpErrorResponse && e.status === 403 ? of([]) : throwError(() => e))),
    );
  }

  enviadas(): Observable<ConexionApi[]> {
    return this.http.get<ConexionApi[]>(`${this.base}/connections/sent`);
  }

  admiradores(): Observable<AdmiradoresApi> {
    return this.http.get<AdmiradoresApi>(`${this.base}/connections/admirers`);
  }

  miniatura(url: string): Observable<Blob> {
    return this.http.get(url, { responseType: 'blob' });
  }

  planes(): Observable<PlanApi[]> {
    return this.http.get<PlanApi[]>(`${this.base}/plans`);
  }

  miSuscripcion(): Observable<SuscripcionApi> {
    return this.http.get<SuscripcionApi>(`${this.base}/subscriptions/me`);
  }

  suscribirse(plan: PlanId): Observable<SuscripcionApi> {
    return this.http.post<SuscripcionApi>(`${this.base}/subscriptions`, { plan });
  }

  configPagos(): Observable<ConfigPagosApi> {
    return this.http.get<ConfigPagosApi>(`${this.base}/subscriptions/payments/config`);
  }

  pagarPlan(plan: PlanId, token: string, email: string): Observable<SuscripcionApi> {
    return this.http.post<SuscripcionApi>(`${this.base}/subscriptions/payments`, { plan, token, email });
  }

  suscribirMensual(datos: { plan: PlanId; token: string; email: string; firstName: string; lastName: string; phone: string; address: string; city: string }): Observable<SuscripcionApi> {
    return this.http.post<SuscripcionApi>(`${this.base}/subscriptions/recurring`, datos);
  }

  funciones(): Observable<Record<string, boolean>> {
    return this.http.get<Record<string, boolean>>(`${this.base}/features`);
  }

  estadoEliminacion(): Observable<EliminacionApi> {
    return this.http.get<EliminacionApi>(`${this.base}/account/deletion`);
  }

  pedirEliminacion(password: string): Observable<EliminacionApi> {
    return this.http.post<EliminacionApi>(`${this.base}/account/deletion`, { password });
  }

  cancelarEliminacion(): Observable<void> {
    return this.http.delete<void>(`${this.base}/account/deletion`);
  }

  codigoEliminacion(): Observable<void> {
    return this.http.post<void>(`${this.base}/account/deletion/code`, {});
  }

  confirmarEliminacion(code: string, confirmationWord: string): Observable<void> {
    return this.http.post<void>(`${this.base}/account/deletion/confirm`, { code, confirmationWord });
  }

  miEdad(): Observable<EdadApi> {
    return this.http.get<EdadApi>(`${this.base}/students/me/age`);
  }

  completarNacimiento(birthDate: string): Observable<EdadApi> {
    return this.http.put<EdadApi>(`${this.base}/students/me/birth-date`, { birthDate });
  }

  estadoTerminos(): Observable<TerminosApi> {
    return this.http.get<TerminosApi>(`${this.base}/legal/terms`);
  }

  aceptarTerminos(version: string): Observable<TerminosApi> {
    return this.http.post<TerminosApi>(`${this.base}/legal/terms/accept`, { version });
  }

  momentos(): Observable<MomentoApi[]> {
    return this.http.get<MomentoApi[]>(`${this.base}/moments`);
  }

  publicarMomento(texto: string, foto: Blob | null): Observable<unknown> {
    const formulario = new FormData();
    if (texto.trim()) formulario.append('text', texto.trim());
    if (foto) formulario.append('file', foto, 'momento.jpg');
    return this.http.post(`${this.base}/moments`, formulario);
  }

  verMomento(id: number): Observable<unknown> {
    return this.http.post(`${this.base}/moments/${id}/views`, {});
  }

  visitantesDeMomento(id: number): Observable<MomentoVisitantesApi> {
    return this.http.get<MomentoVisitantesApi>(`${this.base}/moments/${id}/viewers`);
  }

  borrarMomento(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/moments/${id}`);
  }

  juegosCon(otro: number): Observable<JuegoApi[]> {
    return this.http.get<JuegoApi[]>(`${this.base}/games`, { params: new HttpParams().set('with', otro) });
  }

  iniciarJuego(opponentId: number, type: TipoJuego): Observable<JuegoApi> {
    return this.http.post<JuegoApi>(`${this.base}/games`, { opponentId, type });
  }

  jugar(id: number, move: string): Observable<JuegoApi> {
    return this.http.post<JuegoApi>(`${this.base}/games/${id}/moves`, { move });
  }

  rendirse(id: number): Observable<JuegoApi> {
    return this.http.post<JuegoApi>(`${this.base}/games/${id}/forfeit`, {});
  }

  publicacionesMercado(categoria: CategoriaMercado | null, texto: string): Observable<PublicacionMercadoApi[]> {
    let params = new HttpParams();
    if (categoria) params = params.set('category', categoria);
    if (texto.trim()) params = params.set('q', texto.trim());
    return this.http.get<PublicacionMercadoApi[]>(`${this.base}/listings`, { params });
  }

  misPublicaciones(): Observable<PublicacionMercadoApi[]> {
    return this.http.get<PublicacionMercadoApi[]>(`${this.base}/listings/mine`);
  }

  publicarEnMercado(datos: { category: CategoriaMercado; title: string; description: string; priceCents: number }): Observable<PublicacionMercadoApi> {
    return this.http.post<PublicacionMercadoApi>(`${this.base}/listings`, datos);
  }

  subirFotoPublicacion(id: number, archivo: Blob): Observable<{ photoUrl: string }> {
    const formulario = new FormData();
    formulario.append('file', archivo, 'foto.jpg');
    return this.http.post<{ photoUrl: string }>(`${this.base}/listings/${id}/photos`, formulario);
  }

  quitarFotoPublicacion(id: number, clave: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/listings/${id}/photos/${encodeURIComponent(clave)}`);
  }

  marcarVendida(id: number): Observable<PublicacionMercadoApi> {
    return this.http.patch<PublicacionMercadoApi>(`${this.base}/listings/${id}/sold`, {});
  }

  retirarPublicacion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/listings/${id}`);
  }

  reportarPublicacion(id: number, reason: MotivoReporte, details: string): Observable<void> {
    return this.http.post<void>(`${this.base}/listings/${id}/reports`, { reason, details });
  }

  muroConfesiones(): Observable<ConfesionApi[]> {
    return this.http.get<ConfesionApi[]>(`${this.base}/confessions`);
  }

  confesion(id: number): Observable<ConfesionDetalleApi> {
    return this.http.get<ConfesionDetalleApi>(`${this.base}/confessions/${id}`);
  }

  publicarConfesion(text: string): Observable<unknown> {
    return this.http.post(`${this.base}/confessions`, { text });
  }

  retirarConfesion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/confessions/${id}`);
  }

  responderConfesion(id: number, text: string, reveal: boolean): Observable<unknown> {
    return this.http.post(`${this.base}/confessions/${id}/replies`, { text, reveal });
  }

  reportarConfesion(id: number, reason: MotivoConfesion): Observable<void> {
    return this.http.post<void>(`${this.base}/confessions/${id}/reports`, { reason });
  }

  reportarRespuesta(id: number, reason: MotivoConfesion): Observable<void> {
    return this.http.post<void>(`${this.base}/confessions/replies/${id}/reports`, { reason });
  }

  mediosDeChat(otro: number): Observable<MedioChatApi[]> {
    return this.http.get<MedioChatApi[]>(`${this.base}/chat-extras/conversations/${otro}`);
  }

  enviarSticker(recipientId: number, code: string): Observable<MedioChatApi> {
    return this.http.post<MedioChatApi>(`${this.base}/chat-extras/stickers`, { recipientId, code });
  }

  enviarNotaDeVoz(recipientId: number, audio: Blob): Observable<MedioChatApi> {
    const formulario = new FormData();
    formulario.append('recipientId', String(recipientId));
    formulario.append('file', audio, 'voz');
    return this.http.post<MedioChatApi>(`${this.base}/chat-extras/voice`, formulario);
  }

  enviarFotoUnaVista(recipientId: number, foto: Blob): Observable<MedioChatApi> {
    const formulario = new FormData();
    formulario.append('recipientId', String(recipientId));
    formulario.append('file', foto, 'foto.jpg');
    return this.http.post<MedioChatApi>(`${this.base}/chat-extras/photos`, formulario);
  }

  audioDeChat(id: number): Observable<Blob> {
    return this.http.get(`${this.base}/chat-extras/media/${id}/audio`, { responseType: 'blob' });
  }

  abrirFotoUnaVista(id: number): Observable<Blob> {
    return this.http.post(`${this.base}/chat-extras/media/${id}/open`, {}, { responseType: 'blob' });
  }

  reaccionar(target: ObjetivoReaccion, targetId: number, emoji: string): Observable<void> {
    return this.http.put<void>(`${this.base}/chat-extras/reactions`, { target, targetId, emoji });
  }

  reacciones(target: ObjetivoReaccion, ids: number[]): Observable<ReaccionApi[]> {
    return this.http.get<ReaccionApi[]>(`${this.base}/chat-extras/reactions`, { params: new HttpParams().set('target', target).set('ids', ids.join(',')) });
  }

  cursosAcademicos(texto: string): Observable<ItemAcademicoApi[]> {
    return this.http.get<ItemAcademicoApi[]>(`${this.base}/academics/courses`, { params: new HttpParams().set('q', texto) });
  }

  agregarCurso(name: string): Observable<ItemAcademicoApi> {
    return this.http.post<ItemAcademicoApi>(`${this.base}/academics/courses`, { name });
  }

  profesores(texto: string): Observable<ItemAcademicoApi[]> {
    return this.http.get<ItemAcademicoApi[]>(`${this.base}/academics/professors`, { params: new HttpParams().set('q', texto) });
  }

  agregarProfesor(name: string): Observable<ItemAcademicoApi> {
    return this.http.post<ItemAcademicoApi>(`${this.base}/academics/professors`, { name });
  }

  rankingProfesores(orden: OrdenRanking): Observable<ProfesorRankingApi[]> {
    return this.http.get<ProfesorRankingApi[]>(`${this.base}/academics/professors/ranking`, { params: new HttpParams().set('order', orden) });
  }

  profesor(id: number): Observable<ProfesorDetalleApi> {
    return this.http.get<ProfesorDetalleApi>(`${this.base}/academics/professors/${id}`);
  }

  resenarProfesor(id: number, datos: { rating: number; difficulty: number; courseId: number | null; text: string }): Observable<void> {
    return this.http.post<void>(`${this.base}/academics/professors/${id}/reviews`, datos);
  }

  materiales(cursoId: number | null, profesorId: number | null): Observable<MaterialApi[]> {
    let params = new HttpParams();
    if (cursoId) params = params.set('courseId', cursoId);
    if (profesorId) params = params.set('professorId', profesorId);
    return this.http.get<MaterialApi[]>(`${this.base}/academics/materials`, { params });
  }

  compartirMaterial(datos: { courseId: number; professorId: number | null; kind: TipoMaterial; title: string; description: string; archivo: Blob; nombre: string }): Observable<unknown> {
    const formulario = new FormData();
    formulario.append('courseId', String(datos.courseId));
    if (datos.professorId) formulario.append('professorId', String(datos.professorId));
    formulario.append('kind', datos.kind);
    formulario.append('title', datos.title);
    formulario.append('description', datos.description);
    formulario.append('file', datos.archivo, datos.nombre);
    return this.http.post(`${this.base}/academics/materials`, formulario);
  }

  archivoMaterial(id: number): Observable<Blob> {
    return this.http.get(`${this.base}/academics/materials/${id}/file`, { responseType: 'blob' });
  }

  retirarMaterial(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/academics/materials/${id}`);
  }

  reportarAcademico(target: 'MATERIAL' | 'REVIEW', targetId: number, reason: MotivoAcademico): Observable<void> {
    return this.http.post<void>(`${this.base}/academics/reports`, { target, targetId, reason });
  }

  avisos(): Observable<BandejaApi> {
    return this.http.get<BandejaApi>(`${this.base}/notifications`);
  }

  leerAvisos(): Observable<void> {
    return this.http.post<void>(`${this.base}/notifications/read-all`, {});
  }

  registrarVisita(id: number): Observable<unknown> {
    return this.http.post(`${this.base}/students/${id}/views`, {});
  }

  visitantes(): Observable<VisitantesApi> {
    return this.http.get<VisitantesApi>(`${this.base}/students/me/views`);
  }

  cancelarSuscripcion(): Observable<SuscripcionApi> {
    return this.http.patch<SuscripcionApi>(`${this.base}/subscriptions/me/cancel`, {});
  }

  conectar(recipientId: number): Observable<ConexionApi> {
    return this.http.post<ConexionApi>(`${this.base}/connections`, { recipientId });
  }

  aceptar(id: number): Observable<ConexionApi> {
    return this.http.patch<ConexionApi>(`${this.base}/connections/${id}/accept`, {});
  }

  rechazar(id: number): Observable<ConexionApi> {
    return this.http.patch<ConexionApi>(`${this.base}/connections/${id}/reject`, {});
  }

  cancelar(id: number): Observable<ConexionApi> {
    return this.http.patch<ConexionApi>(`${this.base}/connections/${id}/cancel`, {});
  }

  conversacion(otroId: number): Observable<MensajeApi[]> {
    return this.http.get<MensajeApi[]>(`${this.base}/messages/conversations/${otroId}`);
  }

  enviarMensaje(recipientId: number, content: string): Observable<MensajeApi> {
    return this.http.post<MensajeApi>(`${this.base}/messages`, { recipientId, content });
  }

  borrarMensaje(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/messages/${id}`);
  }

  bloqueos(): Observable<BloqueoApi[]> {
    return this.http.get<BloqueoApi[]>(`${this.base}/blocks`);
  }

  bloquear(blockedStudentId: number): Observable<BloqueoApi> {
    return this.http.post<BloqueoApi>(`${this.base}/blocks`, { blockedStudentId });
  }

  desbloquear(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/blocks/${id}`);
  }

  reportar(targetId: number, reason: string, detail: string): Observable<unknown> {
    return this.http.post(`${this.base}/reports`, { targetType: 'STUDENT', targetId, reason, detail });
  }

  meetups(): Observable<MeetupApi[]> {
    return this.http.get<MeetupApi[]>(`${this.base}/meetups`);
  }

  misMeetups(): Observable<MeetupApi[]> {
    return this.http.get<MeetupApi[]>(`${this.base}/meetups/mine`);
  }

  crearMeetup(datos: MeetupDatos): Observable<MeetupApi> {
    return this.http.post<MeetupApi>(`${this.base}/meetups`, datos);
  }

  cancelarMeetup(id: number): Observable<MeetupApi> {
    return this.http.patch<MeetupApi>(`${this.base}/meetups/${id}/cancel`, {});
  }

  solicitarMeetup(id: number): Observable<ParticipacionApi> {
    return this.http.post<ParticipacionApi>(`${this.base}/meetups/${id}/participations`, {});
  }

  retirarseMeetup(id: number): Observable<ParticipacionApi> {
    return this.http.patch<ParticipacionApi>(`${this.base}/meetups/${id}/participations/me/withdraw`, {});
  }

  confirmarParticipante(meetupId: number, studentId: number): Observable<ParticipacionApi> {
    return this.http.patch<ParticipacionApi>(`${this.base}/meetups/${meetupId}/participations/${studentId}/confirm`, {});
  }

  invitarAMeetup(meetupId: number, studentId: number): Observable<ParticipacionApi> {
    return this.http.post<ParticipacionApi>(`${this.base}/meetups/${meetupId}/invitations`, { studentId });
  }

  aceptarInvitacion(meetupId: number): Observable<ParticipacionApi> {
    return this.http.patch<ParticipacionApi>(`${this.base}/meetups/${meetupId}/invitations/me/accept`, {});
  }

  rechazarInvitacion(meetupId: number): Observable<ParticipacionApi> {
    return this.http.patch<ParticipacionApi>(`${this.base}/meetups/${meetupId}/invitations/me/decline`, {});
  }

  comunidades(): Observable<ComunidadApi[]> {
    return this.http.get<ComunidadApi[]>(`${this.base}/communities`);
  }

  crearComunidad(name: string, description: string): Observable<ComunidadApi> {
    return this.http.post<ComunidadApi>(`${this.base}/communities`, { name, description });
  }

  unirseComunidad(id: number): Observable<unknown> {
    return this.http.post(`${this.base}/communities/${id}/members`, {});
  }

  salirComunidad(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/communities/${id}/members/me`);
  }

  publicaciones(id: number): Observable<PublicacionApi[]> {
    return this.http.get<PublicacionApi[]>(`${this.base}/communities/${id}/posts`);
  }

  publicar(id: number, content: string): Observable<PublicacionApi> {
    return this.http.post<PublicacionApi>(`${this.base}/communities/${id}/posts`, { content });
  }

  comunidad(id: number): Observable<ComunidadApi> {
    return this.http.get<ComunidadApi>(`${this.base}/communities/${id}`);
  }

  miembrosComunidad(id: number): Observable<MiembroComunidadApi[]> {
    return this.http.get<MiembroComunidadApi[]>(`${this.base}/communities/${id}/members`);
  }

  chatComunidad(id: number): Observable<MensajeComunidadApi[]> {
    return this.http.get<MensajeComunidadApi[]>(`${this.base}/communities/${id}/chat`);
  }

  enviarChatComunidad(id: number, content: string): Observable<MensajeComunidadApi> {
    return this.http.post<MensajeComunidadApi>(`${this.base}/communities/${id}/chat`, { content });
  }
}
