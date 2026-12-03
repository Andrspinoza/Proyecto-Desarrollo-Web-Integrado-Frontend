import { MensajeApi } from './api.models';
import { aplicarBorrado } from './mensajes-borrados';

const lista: MensajeApi[] = [
  { id: 1, senderId: 1, recipientId: 2, content: 'Hola', sentAt: '2026-12-03T12:00:00Z' },
  { id: 2, senderId: 1, recipientId: 2, content: 'Uy', sentAt: '2026-12-03T12:01:00Z' },
];

describe('mensajes borrados', () => {
  it('en el plan gratis deja «se eliminó un mensaje» sin el texto', () => {
    const resultado = aplicarBorrado(lista, { messageId: 2, senderId: 1, recipientId: 2, leavesTrace: true });
    expect(resultado.length).toBe(2);
    expect(resultado[1].deleted).toBe(true);
    expect(resultado[1].content).toBe('');
    expect(resultado[0].content).toBe('Hola');
  });

  it('con plan de pago el mensaje desaparece', () => {
    const resultado = aplicarBorrado(lista, { messageId: 2, senderId: 1, recipientId: 2, leavesTrace: false });
    expect(resultado.map((m) => m.id)).toEqual([1]);
  });
});
