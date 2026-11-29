import { eventoDeApi, sinConsulta } from './analitica';

describe('analitica', () => {
  it('traduce las acciones de la API a eventos', () => {
    expect(eventoDeApi('PATCH', '/api/v1/connections/12/accept')).toBe('match');
    expect(eventoDeApi('POST', '/api/v1/messages')).toBe('mensaje_enviado');
    expect(eventoDeApi('POST', '/api/v1/meetups')).toBe('meetup_creado');
    expect(eventoDeApi('GET', '/api/v1/students/discover?q=ana')).toBe('busqueda');
    expect(eventoDeApi('POST', '/api/v1/communities/3/posts')).toBe('publicacion');
  });

  it('ignora lecturas y rutas que no son acciones', () => {
    expect(eventoDeApi('GET', '/api/v1/messages/conversations/4')).toBeNull();
    expect(eventoDeApi('GET', '/api/v1/connections')).toBeNull();
    expect(eventoDeApi('POST', 'https://otro.sitio/messages')).toBeNull();
  });

  it('quita el token y la consulta de las URL que se envían', () => {
    expect(sinConsulta('https://que-sale.me/verificar?token=secreto')).toBe('https://que-sale.me/verificar');
    expect(sinConsulta('https://que-sale.me/restablecer?token=x#a')).toBe('https://que-sale.me/restablecer');
    expect(sinConsulta(undefined)).toBeUndefined();
  });
});
