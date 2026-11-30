import { describe, expect, it } from 'vitest';
import { configuracionCulqi } from './culqi.service';

describe('configuracionCulqi', () => {
  const config = configuracionCulqi(
    { publicKey: 'pk_test_x', titulo: '¿Qué sale? Campus', montoEnCentimos: 500, correo: 'ana@utp.edu.pe' },
    'https://que-sale.me/logo-quesale.png',
  ) as {
    settings: { currency: string; amount: number };
    client: { email: string };
    options: { paymentMethods: Record<string, boolean> };
    appearance: { buttonCardPayText: string };
  };

  it('cobra en soles el monto en céntimos con el correo del estudiante', () => {
    expect(config.settings).toMatchObject({ currency: 'PEN', amount: 500 });
    expect(config.client.email).toBe('ana@utp.edu.pe');
    expect(config.appearance.buttonCardPayText).toBe('Pagar');
  });

  it('solo ofrece tarjeta y Yape', () => {
    const activos = Object.entries(config.options.paymentMethods).filter(([, activo]) => activo).map(([metodo]) => metodo);
    expect(activos).toEqual(['tarjeta', 'yape']);
  });
});
