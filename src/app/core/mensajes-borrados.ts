import { MensajeApi, MensajeBorradoApi } from './api.models';

export function aplicarBorrado(lista: MensajeApi[], borrado: MensajeBorradoApi): MensajeApi[] {
  if (!borrado.leavesTrace) return lista.filter((m) => m.id !== borrado.messageId);
  return lista.map((m) => (m.id === borrado.messageId ? { ...m, content: '', deleted: true } : m));
}
