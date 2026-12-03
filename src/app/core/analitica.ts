import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { PostHog } from 'posthog-js';
import { Consentimiento } from './consentimiento';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

type Regla = [metodo: string, ruta: RegExp, evento: string];

const REGLAS: Regla[] = [
  ['POST', /^\/auth\/register$/, 'registro'],
  ['POST', /^\/auth\/login$/, 'inicio_sesion'],
  ['DELETE', /^\/messages\/\d+$/, 'mensaje_borrado'],
  ['POST', /^\/suggestions$/, 'sugerencia_enviada'],
  ['POST', /^\/email-verifications\/confirm$/, 'correo_verificado'],
  ['PUT', /^\/students\/me\/profile$/, 'perfil_guardado'],
  ['PUT', /^\/students\/me\/photo$/, 'foto_subida'],
  ['GET', /^\/students\/discover$/, 'busqueda'],
  ['POST', /^\/connections$/, 'solicitud_enviada'],
  ['PATCH', /^\/connections\/\d+\/accept$/, 'match'],
  ['PATCH', /^\/connections\/\d+\/reject$/, 'solicitud_rechazada'],
  ['POST', /^\/messages$/, 'mensaje_enviado'],
  ['POST', /^\/blocks$/, 'bloqueo'],
  ['POST', /^\/reports$/, 'reporte'],
  ['POST', /^\/meetups$/, 'meetup_creado'],
  ['POST', /^\/meetups\/\d+\/participations$/, 'meetup_solicitado'],
  ['POST', /^\/meetups\/\d+\/invitations$/, 'meetup_invitacion'],
  ['PATCH', /^\/meetups\/\d+\/invitations\/me\/accept$/, 'meetup_invitacion_aceptada'],
  ['POST', /^\/communities$/, 'comunidad_creada'],
  ['POST', /^\/communities\/\d+\/members$/, 'comunidad_unida'],
  ['POST', /^\/communities\/\d+\/posts$/, 'publicacion'],
  ['POST', /^\/subscriptions$/, 'suscripcion_activada'],
  ['PATCH', /^\/subscriptions\/me\/cancel$/, 'suscripcion_cancelada'],
  ['GET', /^\/connections\/admirers$/, 'admiradores_vistos'],
  ['GET', /^\/moments$/, 'momentos_abiertos'],
  ['POST', /^\/moments$/, 'momento_publicado'],
  ['POST', /^\/moments\/\d+\/views$/, 'momento_visto'],
  ['GET', /^\/moments\/\d+\/viewers$/, 'momento_visitas_vistas'],
  ['DELETE', /^\/moments\/\d+$/, 'momento_borrado'],
  ['POST', /^\/games\/\d+\/moves$/, 'juego_jugada'],
  ['PUT', /^\/chat-extras\/reactions$/, 'chat_reaccion'],
  ['POST', /^\/chat-extras\/media\/\d+\/open$/, 'chat_foto_abierta'],
  ['POST', /^\/academics\/materials$/, 'academico_material_compartido'],
  ['POST', /^\/academics\/professors\/\d+\/reviews$/, 'academico_resena'],
  ['GET', /^\/academics\/professors\/\d+$/, 'academico_profesor_visto'],
  ['POST', /^\/academics\/reports$/, 'academico_reporte'],
  ['GET', /^\/confessions$/, 'confesiones_abiertas'],
  ['POST', /^\/confessions$/, 'confesion_publicada'],
  ['POST', /^\/confessions\/\d+\/replies$/, 'confesion_respuesta'],
  ['POST', /^\/confessions\/(replies\/)?\d+\/reports$/, 'confesion_reporte'],
  ['GET', /^\/listings$/, 'mercado_busqueda'],
  ['POST', /^\/listings$/, 'mercado_publicado'],
  ['POST', /^\/listings\/\d+\/photos$/, 'mercado_foto_subida'],
  ['PATCH', /^\/listings\/\d+\/sold$/, 'mercado_vendido'],
  ['POST', /^\/listings\/\d+\/reports$/, 'mercado_reporte'],
  ['POST', /^\/games\/\d+\/forfeit$/, 'juego_rendido'],
];

export function eventoDeApi(metodo: string, url: string): string | null {
  const inicio = url.indexOf(environment.apiUrl);
  if (inicio < 0) return null;
  const ruta = url.slice(inicio + environment.apiUrl.length).split('?')[0];
  const regla = REGLAS.find(([m, r]) => m === metodo && r.test(ruta));
  return regla ? regla[2] : null;
}

function cargarPosthog(assets: string): Promise<PostHog | null> {
  return new Promise((resolver) => {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `${assets}/static/array.js`;
    script.onload = () => resolver((window as unknown as { posthog?: PostHog }).posthog ?? null);
    script.onerror = () => resolver(null);
    document.head.appendChild(script);
  });
}

export function sinConsulta(url: unknown): unknown {
  return typeof url === 'string' ? url.split('?')[0].split('#')[0] : url;
}

@Injectable({ providedIn: 'root' })
export class AnaliticaService {
  private readonly auth = inject(AuthService);
  private readonly cliente = signal<PostHog | null>(null);
  private readonly flags = signal<Record<string, string | boolean>>({});
  private readonly consentimiento = inject(Consentimiento);
  private identificado: string | null = null;
  private iniciado = false;

  constructor() {
    effect(() => {
      const eleccion = this.consentimiento.eleccion();
      if (!environment.posthogKey || typeof window === 'undefined') return;
      if (eleccion === 'si' && !this.iniciado) {
        this.iniciado = true;
        void this.iniciar();
      } else if (eleccion === 'si') {
        this.cliente()?.opt_in_capturing();
      } else if (eleccion === 'no') {
        this.cliente()?.opt_out_capturing();
      }
    });
    effect(() => {
      const posthog = this.cliente();
      const yo = this.auth.yo();
      if (!posthog) return;
      if (yo && this.identificado !== String(yo.id)) {
        this.identificado = String(yo.id);
        posthog.identify(this.identificado, { universidad: yo.universityId });
      } else if (!yo && !this.auth.autenticado() && this.identificado) {
        this.identificado = null;
        posthog.reset();
      }
    });
  }

  capturar(evento: string, propiedades?: Record<string, unknown>): void {
    this.cliente()?.capture(evento, propiedades);
  }

  activa(flag: string) {
    return computed(() => this.flags()[flag] === true);
  }

  variante(flag: string) {
    return computed(() => this.flags()[flag]);
  }

  private async iniciar(): Promise<void> {
    const posthog = await cargarPosthog(environment.posthogHost.replace('.i.posthog.com', '-assets.i.posthog.com'));
    if (!posthog) return;
    posthog.init(environment.posthogKey, {
      api_host: environment.posthogHost,
      person_profiles: 'identified_only',
      capture_pageview: 'history_change',
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
      respect_dnt: true,
      before_send: (evento) => {
        if (!evento) return evento;
        for (const clave of ['$current_url', '$referrer', '$initial_current_url', '$initial_referrer']) {
          if (clave in evento.properties) evento.properties[clave] = sinConsulta(evento.properties[clave]);
        }
        return evento;
      },
    });
    if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing();
    posthog.onFeatureFlags((_lista, variantes) => this.flags.set({ ...variantes }));
    this.cliente.set(posthog);
  }
}
