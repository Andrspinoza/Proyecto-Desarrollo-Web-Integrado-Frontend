import { Injectable } from '@angular/core';

interface CulqiToken {
  id: string;
}

interface CulqiInstance {
  token?: CulqiToken | null;
  error?: { user_message?: string; merchant_message?: string } | null;
  culqi: () => void;
  open: () => void;
  close: () => void;
}

type CulqiCheckoutConstructor = new (publicKey: string, config: unknown) => CulqiInstance;

export interface PagoCulqi {
  publicKey: string;
  titulo: string;
  montoEnCentimos: number;
  correo: string;
  soloTarjeta?: boolean;
}

const SCRIPT = 'https://js.culqi.com/checkout-js';
const NARANJA = '#b84100';

export function configuracionCulqi(pago: PagoCulqi, logo: string): unknown {
  const metodos = { tarjeta: true, yape: !pago.soloTarjeta, billetera: false, bancaMovil: false, agente: false, cuotealo: false };
  return {
    settings: { title: pago.titulo, currency: 'PEN', amount: pago.montoEnCentimos },
    client: { email: pago.correo },
    options: { lang: 'auto', installments: false, modal: true, paymentMethods: metodos, paymentMethodsSort: pago.soloTarjeta ? ['tarjeta'] : ['tarjeta', 'yape'] },
    appearance: {
      theme: 'default',
      menuType: 'sidebar',
      buttonCardPayText: 'Pagar',
      logo,
      defaultStyle: { bannerColor: NARANJA, buttonBackground: NARANJA, menuColor: NARANJA, linksColor: NARANJA, buttonTextColor: '#ffffff', priceColor: NARANJA },
    },
  };
}

@Injectable({ providedIn: 'root' })
export class CulqiService {
  private carga: Promise<CulqiCheckoutConstructor> | null = null;

  pagar(pago: PagoCulqi): Promise<string> {
    return this.cargarScript().then(
      (CulqiCheckout) =>
        new Promise<string>((resolver, rechazar) => {
          const culqi = new CulqiCheckout(pago.publicKey, configuracionCulqi(pago, `${location.origin}/logo-quesale.png`));
          culqi.culqi = () => {
            if (culqi.token?.id) {
              culqi.close();
              resolver(culqi.token.id);
            } else if (culqi.error) {
              rechazar(new Error(culqi.error.user_message || 'No se pudo procesar el pago.'));
            }
          };
          culqi.open();
        }),
    );
  }

  private cargarScript(): Promise<CulqiCheckoutConstructor> {
    const existente = (window as unknown as { CulqiCheckout?: CulqiCheckoutConstructor }).CulqiCheckout;
    if (existente) return Promise.resolve(existente);
    if (this.carga) return this.carga;
    this.carga = new Promise<CulqiCheckoutConstructor>((resolver, rechazar) => {
      const script = document.createElement('script');
      script.src = SCRIPT;
      script.async = true;
      script.onload = () => {
        const cargado = (window as unknown as { CulqiCheckout?: CulqiCheckoutConstructor }).CulqiCheckout;
        if (cargado) resolver(cargado);
        else rechazar(new Error('No se pudo abrir la ventana de pago.'));
      };
      script.onerror = () => {
        this.carga = null;
        rechazar(new Error('No se pudo abrir la ventana de pago. Revisa tu conexión.'));
      };
      document.body.appendChild(script);
    });
    return this.carga;
  }
}
