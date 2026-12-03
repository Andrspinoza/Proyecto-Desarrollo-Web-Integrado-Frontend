import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { VERSION_TERMINOS } from '../../core/cuenta.service';
import { Logo } from '../../ui/logo';
import { TemaToggle } from '../../ui/tema-toggle';

export const CORREO_CONTACTO = 'contacto@que-sale.me';

@Component({
  selector: 'app-legal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, TemaToggle],
  template: `
    <app-tema-toggle class="fixed top-4 right-4 z-20" />
    <main class="max-w-3xl mx-auto px-4 py-10 sm:py-14">
      <a routerLink="/" class="flex items-center gap-2 no-underline text-brand font-display font-bold text-xl mb-8"><app-logo class="h-9 w-9" /> ¿Qué sale?</a>
      <nav class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-subtle mb-6 max-w-sm">
        <a routerLink="/terminos" class="btn !min-h-10 border-0 no-underline" [class.btn-primary]="tipo() === 'terminos'" [class.btn-ghost]="tipo() !== 'terminos'">Términos</a>
        <a routerLink="/privacidad" class="btn !min-h-10 border-0 no-underline" [class.btn-primary]="tipo() === 'privacidad'" [class.btn-ghost]="tipo() !== 'privacidad'">Privacidad</a>
      </nav>
      <article class="card p-6 sm:p-9 legal">
        @if (tipo() === 'terminos') {
          <h1>Términos y condiciones</h1>
          <p class="text-muted">Versión {{ version }} · Rigen desde el 2 de diciembre de 2026.</p>

          <div class="resumen">
            <strong>En pocas palabras</strong>
            <ul>
              <li>¿Qué sale? es solo para estudiantes universitarios de 16 años o más, con su correo institucional.</li>
              <li>Si tienes 16 o 17 años, solo te conectas con otros menores de edad.</li>
              <li>Trata bien a los demás: el acoso, el contenido sexual y las estafas te sacan de la plataforma.</li>
              <li>Cuídate en los encuentros: lugares públicos y alguien de confianza que sepa dónde estás.</li>
              <li>Puedes eliminar tu cuenta cuando quieras desde Mi perfil.</li>
            </ul>
          </div>

          <h2>1. Quiénes somos y qué aceptas</h2>
          <p>¿Qué sale? es una plataforma para que estudiantes universitarios se conozcan, conecten y organicen salidas, juntadas y encuentros de estudio. Es un proyecto académico de estudiantes de la Universidad Tecnológica del Perú y no está afiliado a ninguna otra universidad: los nombres y logos de las universidades son de sus dueños. Al crear tu cuenta, o al seguir usándola cuando cambiemos estos términos, aceptas estos términos y nuestra <a routerLink="/privacidad">política de privacidad</a>.</p>

          <h2>2. Quién puede usar ¿Qué sale?</h2>
          <ul>
            <li>Estudiantes con un correo institucional de una universidad admitida, que verifican con un código.</li>
            <li>Personas de <strong>16 años o más</strong>. Pedimos tu fecha de nacimiento al registrarte y no se puede cambiar después.</li>
            <li>Una persona, una cuenta. Tu nombre, tus fotos y tu universidad deben ser reales.</li>
            <li>No pueden usarla personas condenadas por delitos contra la libertad sexual o por violencia contra la mujer o los integrantes del grupo familiar.</li>
          </ul>

          <h2>3. Si tienes 16 o 17 años</h2>
          <p>Para protegerte, tu cuenta funciona en <strong>modo menor</strong> hasta que cumplas 18:</p>
          <ul>
            <li>En Descubrir solo ves a otros menores de edad, y solo ellos te ven a ti.</li>
            <li>Solo puedes conectarte, chatear, llamar y hacer salidas sociales con otros menores.</li>
            <li>No eliges preferencia romántica.</li>
            <li>Puedes usar comunidades, encuentros académicos y el repositorio académico como todos.</li>
          </ul>
          <p>El día que cumplas 18 se activan todas las funciones. Mentir sobre tu edad es motivo de eliminación de la cuenta.</p>

          <h2>4. Tu cuenta</h2>
          <p>Cuida tu contraseña: eres responsable de lo que se haga con tu cuenta. Si crees que alguien entró sin permiso, cámbiala y escríbenos. No vendas, prestes ni compartas tu cuenta.</p>

          <h2>5. Normas de la comunidad</h2>
          <p>No está permitido:</p>
          <ul>
            <li>Acosar, amenazar, intimidar, discriminar o humillar a alguien, incluso en tono de broma.</li>
            <li>Enviar o publicar desnudos, contenido sexual o pedirlo, y cualquier contenido sexual que involucre a menores de edad, que además denunciamos a las autoridades.</li>
            <li>Publicar violencia, odio, drogas, armas o cualquier contenido ilegal.</li>
            <li>Compartir datos personales de otras personas (teléfono, dirección, fotos) sin su permiso.</li>
            <li>Hacerte pasar por otra persona, crear cuentas falsas o usar bots y programas automáticos.</li>
            <li>Hacer spam, publicidad o pedir dinero.</li>
            <li>Estafar en el mercado o vender productos prohibidos, robados o falsificados.</li>
            <li>Usar las confesiones anónimas para exponer, difamar o dañar a alguien.</li>
          </ul>

          <h2>6. Encuentros en persona</h2>
          <p>Las salidas y meetups son acuerdos entre estudiantes. ¿Qué sale? no los organiza ni los supervisa, y no verifica antecedentes. Para cuidarte:</p>
          <ul>
            <li>Conversa en la plataforma antes de verte con alguien.</li>
            <li>Encuéntrate en lugares públicos y concurridos, como el campus o una cafetería.</li>
            <li>Avisa a alguien de confianza a dónde vas y con quién.</li>
            <li>Llega y vuelve por tu cuenta. No dejes tu bebida sola.</li>
            <li>Si algo te incomoda, vete. Bloquea y reporta a quien no respete tus límites.</li>
            <li>En una emergencia llama al 105 (Policía Nacional). Para violencia contra la mujer o familiar, llama a la Línea 100.</li>
          </ul>

          <h2>7. Lo que publicas</h2>
          <p>Lo que publicas sigue siendo tuyo. Nos das permiso, sin costo y mientras esté publicado, para guardarlo y mostrarlo dentro de ¿Qué sale? a quien corresponda. Eres responsable de tener los derechos sobre lo que subes: no subas fotos de otras personas sin su permiso ni material académico que no puedas compartir. Si alguien publica algo tuyo sin permiso, escríbenos y lo retiramos. Algunas cosas se borran solas: las historias a las 24 horas y las fotos de una sola vista al abrirse.</p>

          <h2>8. Funciones especiales</h2>
          <ul>
            <li><strong>Confesiones:</strong> tu nombre no se muestra a otros estudiantes. Aun así, los administradores pueden ver quién publicó para moderar, y lo entregamos si una autoridad lo pide por orden judicial.</li>
            <li><strong>Mercado:</strong> las compras y ventas son entre estudiantes. No cobramos, no intermediamos y no respondemos por el producto ni por el pago.</li>
            <li><strong>Repositorio académico:</strong> las reseñas de profesores deben ser opiniones honestas sobre su labor, sin insultos ni datos de su vida privada.</li>
          </ul>

          <h2>9. Moderación</h2>
          <p>Puedes bloquear y reportar a cualquier persona o contenido. El contenido con varios reportes se oculta automáticamente hasta que un administrador lo revise. Si incumples estas normas podemos retirar tu contenido, limitar funciones, suspender o eliminar tu cuenta, según la gravedad. Si crees que nos equivocamos, escríbenos y lo revisamos.</p>

          <h2>10. Premium y pagos</h2>
          <ul>
            <li>Premium se paga por adelantado por 30 días, o con una suscripción mensual que puedes cancelar cuando quieras. El precio se muestra antes de pagar e incluye los impuestos que correspondan.</li>
            <li>Los pagos se procesan con Culqi (tarjeta o Yape). No guardamos los datos de tu tarjeta.</li>
            <li>Premium no bloquea funciones básicas: a lo sumo amplía cantidades.</li>
            <li>Si cancelas la suscripción, Premium sigue hasta el final del periodo pagado. Si hubo un cobro indebido o un error, escríbenos y lo devolvemos.</li>
            <li>Tienes los derechos del Código de Protección y Defensa del Consumidor (Ley N.° 29571) y puedes presentarnos un reclamo escribiéndonos.</li>
          </ul>

          <h2>11. Eliminar tu cuenta</h2>
          <p>Puedes eliminarla desde Mi perfil. Se desactiva de inmediato y se borra a los 30 días, salvo que entres antes y canceles; también puedes borrarla al instante con un código que llega a tu correo. Si eliminas tu cuenta, el tiempo de Premium que te quede no se reembolsa. Qué se borra y qué se conserva está en la <a routerLink="/privacidad">política de privacidad</a>.</p>

          <h2>12. Disponibilidad y responsabilidad</h2>
          <p>¿Qué sale? es un proyecto académico y se ofrece tal como está. Hacemos lo posible para que funcione bien y sea seguro, pero puede haber interrupciones o errores. No respondemos por lo que hagan otros usuarios dentro o fuera de la plataforma, salvo lo que la ley peruana no permita excluir.</p>

          <h2>13. Nuestra marca y nuestro código</h2>
          <p>¿Qué sale?, con su nombre, logo, diseño y código, es obra de <strong>André Espinoza</strong>, su titular, quien lo desarrolló con el consentimiento de sus compañeros de curso. Todos los derechos reservados. No puedes copiarlos, distribuirlos ni modificarlos sin su autorización escrita, ni extraer datos de la plataforma de forma automática o intentar vulnerar su seguridad. Contacto: <a [href]="'mailto:' + correo">{{ correo }}</a>.</p>

          <h2>14. Cambios a estos términos</h2>
          <p>Si los cambiamos, te avisaremos y te pediremos que los aceptes otra vez al entrar. Si no estás de acuerdo, puedes eliminar tu cuenta.</p>

          <h2>15. Ley aplicable, reclamos y contacto</h2>
          <p>Estos términos se rigen por las leyes del Perú. Escríbenos a <a [href]="'mailto:' + correo">{{ correo }}</a> para cualquier consulta. Para un reclamo o una queja usa nuestro <a routerLink="/reclamaciones">Libro de Reclamaciones</a>; te respondemos en un plazo máximo de 15 días hábiles. También puedes acudir al Indecopi.</p>
        } @else {
          <h1>Política de privacidad</h1>
          <p class="text-muted">Versión {{ version }} · Conforme a la Ley N.° 29733, Ley de Protección de Datos Personales, y su reglamento (D.S. N.° 016-2024-JUS).</p>

          <div class="resumen">
            <strong>En pocas palabras</strong>
            <ul>
              <li>Guardamos lo necesario para que la app funcione: tu cuenta, tu perfil y lo que haces en ella.</li>
              <li>No vendemos tus datos ni los usamos para publicidad.</li>
              <li>Tus mensajes solo los ven tú y la otra persona.</li>
              <li>Puedes ver, corregir y borrar tus datos, y eliminar tu cuenta cuando quieras.</li>
            </ul>
          </div>

          <h2>1. Quién es responsable de tus datos</h2>
          <p>El responsable del tratamiento de tus datos es <strong>André Espinoza</strong>, titular de ¿Qué sale?, proyecto nacido en el curso Desarrollo Web Integrado de la Universidad Tecnológica del Perú. Contacto: <a [href]="'mailto:' + correo">{{ correo }}</a>.</p>

          <h2>2. Qué datos guardamos</h2>
          <ul>
            <li><strong>Cuenta:</strong> correo institucional, nombres, universidad, fecha de nacimiento y contraseña cifrada (nadie puede leerla, ni nosotros).</li>
            <li><strong>Perfil:</strong> fotos, carrera, ciclo, sede, género, preferencia, intereses, habilidades y descripción. Tú eliges si es público o solo para tus conexiones.</li>
            <li><strong>Actividad:</strong> conexiones, mensajes, notas de voz, fotos del chat, reacciones, comunidades, meetups, historias, publicaciones del mercado, confesiones, reseñas, material académico, bloqueos, reportes y visitas a perfiles.</li>
            <li><strong>Pagos:</strong> plan, monto y fecha. Los datos de tu tarjeta o Yape los maneja Culqi; nosotros no los vemos.</li>
            <li><strong>Uso de la app:</strong> qué funciones se usan, con PostHog, sin grabar tu pantalla ni lo que escribes.</li>
            <li><strong>Técnicos:</strong> tu dirección IP para frenar ataques y una sesión guardada en tu navegador que vence en una hora.</li>
          </ul>

          <h2>3. Para qué los usamos</h2>
          <ul>
            <li>Verificar que eres estudiante, calcular tu grupo de edad y mantener tu cuenta.</li>
            <li>Mostrar tu perfil y sugerirte personas afines.</li>
            <li>Entregar mensajes, llamadas y avisos al instante.</li>
            <li>Moderar contenido, prevenir abusos y proteger a los menores de edad.</li>
            <li>Cobrar Premium y atender reclamos.</li>
            <li>Saber qué funciones se usan para mejorarlas.</li>
          </ul>
          <p>Los usamos porque los necesitamos para darte el servicio que pediste y porque tú das tu consentimiento al registrarte. Las métricas de uso no son necesarias para el servicio: si no quieres que las recojamos, escríbenos.</p>

          <h2>4. Si tienes 16 o 17 años</h2>
          <p>La ley peruana permite que los mayores de 14 años den su propio consentimiento para el uso de sus datos en servicios como este. Por eso no pedimos permiso a tus padres, pero tu cuenta funciona en modo menor: solo te ven y te contactan otros menores de edad. Si eres madre, padre o tutor y quieres pedir información o la eliminación de la cuenta de un menor, escríbenos.</p>

          <h2>5. Quién ve tus datos</h2>
          <ul>
            <li>Otros estudiantes ven tu perfil según la privacidad que elijas. Nunca ven tu correo, tu fecha de nacimiento ni tu contraseña.</li>
            <li>Tus mensajes y llamadas solo los ven tú y la otra persona. Las llamadas van directo entre ustedes y no se graban.</li>
            <li>Las confesiones y reseñas no muestran tu nombre a otros estudiantes. Solo los administradores pueden ver quién publicó, para moderar.</li>
            <li>Una autoridad puede pedirnos datos con una orden judicial o un mandato legal. Solo entregamos lo que la orden exige.</li>
          </ul>

          <h2>6. Proveedores y datos fuera del Perú</h2>
          <p>Para que la app funcione usamos servidores de Contabo (Estados Unidos), el DNS de Cloudflare, Culqi para pagos, PostHog para métricas (solo si lo aceptas) y Brevo para enviarte correos con códigos y avisos. Algunos están fuera del Perú. Solo reciben lo necesario para su servicio y deben protegerlo. Al aceptar esta política consientes esa transferencia internacional.</p>

          <h2>7. Lo que se guarda en tu dispositivo</h2>
          <ul>
            <li><strong>Tu sesión:</strong> un token (JWT) que vence en una hora, guardado en el almacenamiento de la pestaña; se borra al cerrar sesión o al cerrar el navegador.</li>
            <li><strong>Tus preferencias:</strong> el tema claro u oscuro, tus búsquedas recientes y tu elección sobre la medición de uso, en el almacenamiento local del navegador.</li>
            <li><strong>Medición de uso:</strong> si la aceptas, PostHog guarda un identificador en el almacenamiento local y en cookies para contar visitas y funciones usadas, sin tu nombre ni tu correo, sin autocaptura y sin grabar tu pantalla. Si la rechazas, no se carga. Puedes cambiar tu elección en «Medición de uso», al pie de la página.</li>
          </ul>

          <h2>8. Cuánto tiempo los guardamos</h2>
          <ul>
            <li>Mientras tengas tu cuenta.</li>
            <li>Las historias, 24 horas. Las fotos de una sola vista, hasta que se abren.</li>
            <li>Los registros de pago se conservan aunque elimines tu cuenta, por obligaciones tributarias y contables.</li>
            <li>Las copias de seguridad se renuevan; lo borrado puede seguir en ellas algunos días hasta que se reemplazan.</li>
          </ul>

          <h2>9. Eliminar tu cuenta</h2>
          <p>Desde Mi perfil. Tu cuenta se desactiva al instante, tu perfil deja de verse y todo se borra a los 30 días, o de inmediato si confirmas con el código que te enviamos. Se borran tus fotos, perfil, mensajes y chats, conexiones, bloqueos, historias, juegos, publicaciones del mercado, confesiones, reseñas, material, reportes, visitas, participaciones y las comunidades y meetups que creaste. Tu registro queda como «Usuario eliminado», sin tu nombre ni tu correo, y tu correo queda libre para volver a registrarte.</p>

          <h2>10. Tus derechos (ARCO)</h2>
          <p>La Ley N.° 29733 te da los derechos ARCO: <strong>acceso</strong> (saber qué datos tenemos y cómo los usamos), <strong>rectificación</strong> (corregirlos), <strong>cancelación</strong> (pedir que los borremos) y <strong>oposición</strong> (oponerte a un uso). Muchas cosas puedes hacerlas tú mismo desde la app: editar tu perfil, rechazar la medición o eliminar tu cuenta. Para lo demás, escribe a <a [href]="'mailto:' + correo">{{ correo }}</a> desde tu correo institucional, con el asunto «Derechos ARCO», indicando qué derecho quieres ejercer y sobre qué datos. Si lo pide alguien en tu nombre, debe acreditar que te representa. Respondemos en estos plazos:</p>
          <ul>
            <li>Información: 8 días hábiles.</li>
            <li>Acceso: 20 días hábiles.</li>
            <li>Rectificación, cancelación u oposición: 10 días hábiles.</li>
          </ul>
          <p>Si no respondemos o no estás conforme, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.</p>

          <h2>11. Cómo los protegemos</h2>
          <p>Conexiones cifradas (HTTPS), contraseñas cifradas, sesiones que vencen, verificación de correo, límites contra intentos de acceso y copias de seguridad. Ningún sistema es infalible: si ocurre un incidente que afecte tus datos, te avisaremos y avisaremos a la autoridad como manda la ley.</p>

          <h2>12. Cambios</h2>
          <p>Si cambiamos esta política, te lo diremos y te pediremos aceptarla otra vez al entrar.</p>
        }
      </article>
      <p class="text-center mt-6"><a routerLink="/" class="text-sm font-bold text-brand">Volver al inicio</a></p>
    </main>
  `,
  styles: `
    .legal h1 { font-family: var(--font-display, inherit); font-size: 1.9rem; font-weight: 800; margin: 0 0 .5rem; }
    .legal h2 { font-family: var(--font-display, inherit); font-size: 1.15rem; font-weight: 700; margin: 1.75rem 0 .5rem; }
    .legal p, .legal li { line-height: 1.65; }
    .legal ul { padding-left: 1.25rem; }
    .legal a { color: var(--color-brand, inherit); font-weight: 700; }
    .legal .resumen { background: var(--color-brand-soft, transparent); border-radius: 1rem; padding: 1rem 1.25rem; margin: 1.25rem 0; }
    .legal .resumen ul { margin: .5rem 0 0; }
  `,
})
export class Legal {
  private readonly ruta = inject(ActivatedRoute);
  private readonly datos = toSignal(this.ruta.data.pipe(map((d) => d['tipo'] as string)), { initialValue: 'terminos' });
  protected readonly tipo = computed(() => (this.datos() === 'privacidad' ? 'privacidad' : 'terminos'));
  protected readonly version = VERSION_TERMINOS;
  protected readonly correo = CORREO_CONTACTO;
}
