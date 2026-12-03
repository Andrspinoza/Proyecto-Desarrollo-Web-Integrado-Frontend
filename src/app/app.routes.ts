import { Routes } from '@angular/router';
import { authGuard, funcionGuard, invitadoGuard, perfilGuard } from './core/guards';
import { Shell } from './layout/shell';

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [invitadoGuard], loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing) },
  { path: 'acceso', canActivate: [invitadoGuard], loadComponent: () => import('./pages/acceso/acceso').then((m) => m.Acceso) },
  { path: 'olvide', canActivate: [invitadoGuard], loadComponent: () => import('./pages/clave/olvide').then((m) => m.Olvide) },
  { path: 'restablecer', loadComponent: () => import('./pages/clave/restablecer').then((m) => m.Restablecer) },
  { path: 'terminos', data: { tipo: 'terminos' }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
  { path: 'privacidad', data: { tipo: 'privacidad' }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
  { path: 'sugerencias', loadComponent: () => import('./pages/sugerencias/sugerencias').then((m) => m.Sugerencias) },
  { path: 'reclamaciones', loadComponent: () => import('./pages/reclamaciones/reclamaciones').then((m) => m.Reclamaciones) },
  { path: 'verificar', loadComponent: () => import('./pages/clave/verificar').then((m) => m.Verificar) },
  { path: 'bienvenida', canActivate: [authGuard], loadComponent: () => import('./pages/bienvenida/bienvenida').then((m) => m.Bienvenida) },
  {
    path: '',
    component: Shell,
    canActivate: [perfilGuard],
    children: [
      { path: 'descubrir', loadComponent: () => import('./pages/descubrir/descubrir').then((m) => m.Descubrir) },
      { path: 'personas/:id', loadComponent: () => import('./pages/persona/persona').then((m) => m.Persona) },
      { path: 'conexiones', loadComponent: () => import('./pages/conexiones/conexiones').then((m) => m.Conexiones) },
      { path: 'mensajes', loadComponent: () => import('./pages/mensajes/mensajes').then((m) => m.Mensajes) },
      { path: 'planes', loadComponent: () => import('./pages/planes/planes').then((m) => m.Planes) },
      { path: 'comunidades', loadComponent: () => import('./pages/comunidades/comunidades').then((m) => m.Comunidades) },
      { path: 'comunidades/:id', loadComponent: () => import('./pages/comunidades/comunidad').then((m) => m.Comunidad) },
      { path: 'academico', canActivate: [funcionGuard('academics')], loadComponent: () => import('./pages/academico/academico').then((m) => m.Academico) },
      { path: 'confesiones', canActivate: [funcionGuard('confessions')], loadComponent: () => import('./pages/confesiones/confesiones').then((m) => m.Confesiones) },
      { path: 'mercado', canActivate: [funcionGuard('marketplace')], loadComponent: () => import('./pages/mercado/mercado').then((m) => m.Mercado) },
      { path: 'notificaciones', loadComponent: () => import('./pages/notificaciones/notificaciones').then((m) => m.Notificaciones) },
      { path: 'premium', loadComponent: () => import('./pages/premium/premium').then((m) => m.Premium) },
      { path: 'perfil', loadComponent: () => import('./pages/perfil/perfil').then((m) => m.Perfil) },
    ],
  },
  { path: '**', redirectTo: '' },
];
