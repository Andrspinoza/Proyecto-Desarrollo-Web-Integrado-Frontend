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
          <p class="text-muted">Versión {{ version }}. Al crear una cuenta o seguir usando ¿Qué sale? aceptas estos términos.</p>

          <h2>1. Qué es ¿Qué sale?</h2>
          <p>Es una plataforma para que estudiantes universitarios se conozcan, conecten y organicen salidas, juntadas y encuentros de estudio. Es un proyecto académico de estudiantes de la Universidad Tecnológica del Perú y no está afiliado a ninguna universidad.</p>

          <h2>2. Quién puede usarla</h2>
          <ul>
            <li>Solo estudiantes con un correo institucional de una universidad admitida, que lo verifican con un código.</li>
            <li>Debes tener <strong>18 años o más</strong>.</li>
            <li>Una persona, una cuenta. Los datos de tu perfil deben ser reales: tu nombre, tu foto y tu universidad.</li>
          </ul>

          <h2>3. Tu cuenta</h2>
          <p>Eres responsable de tu contraseña y de lo que se haga con tu cuenta. Si crees que alguien entró sin permiso, cambia tu contraseña y escríbenos.</p>

          <h2>4. Conducta</h2>
          <p>No está permitido:</p>
          <ul>
            <li>Acosar, amenazar, discriminar o humillar a otra persona.</li>
            <li>Publicar contenido sexual, violento o ilegal, o datos personales de terceros sin su permiso.</li>
            <li>Hacerte pasar por otra persona, crear cuentas falsas o automatizar el uso de la plataforma.</li>
            <li>Vender productos prohibidos en el mercado o engañar en una compraventa.</li>
            <li>Usar las confesiones anónimas para exponer o dañar a alguien.</li>
          </ul>
          <p>Puedes bloquear y reportar a cualquier persona o contenido. El contenido con varios reportes se oculta automáticamente y un administrador lo revisa. Podemos suspender o eliminar cuentas que incumplan estas reglas.</p>

          <h2>5. Encuentros en persona</h2>
          <p>Los meetups y salidas son acuerdos entre estudiantes. Te recomendamos verse en lugares públicos y avisar a alguien de confianza. ¿Qué sale? no organiza ni supervisa los encuentros y no responde por lo que ocurra en ellos.</p>

          <h2>6. Contenido que publicas</h2>
          <p>Lo que publicas sigue siendo tuyo. Nos das permiso para guardarlo y mostrarlo dentro de la plataforma a quien corresponda. Las historias (momentos) se borran a las 24 horas y las fotos de una sola vista se borran al abrirse.</p>

          <h2>7. Premium y pagos</h2>
          <p>Premium se paga por adelantado por 30 días a través de Culqi (tarjeta o Yape). No guardamos los datos de tu tarjeta. Premium no bloquea funciones básicas: a lo sumo amplía cantidades. Si eliminas tu cuenta, el tiempo de Premium que te quede no se reembolsa.</p>

          <h2>8. Eliminar tu cuenta</h2>
          <p>Puedes eliminarla desde Mi perfil. Tu cuenta se desactiva de inmediato y se borra a los 30 días, salvo que entres antes y canceles. También puedes borrarla al instante confirmando con un código que llega a tu correo. El detalle de qué se borra está en la <a routerLink="/privacidad">política de privacidad</a>.</p>

          <h2>9. Cambios</h2>
          <p>Si cambiamos estos términos, te pediremos que los aceptes otra vez al entrar.</p>

          <h2>10. Contacto</h2>
          <p>Escríbenos a <a [href]="'mailto:' + correo">{{ correo }}</a>. Estos términos se rigen por las leyes de la República del Perú.</p>
        } @else {
          <h1>Política de privacidad</h1>
          <p class="text-muted">Versión {{ version }}. Explica qué datos guardamos, para qué y cómo ejercer tus derechos según la Ley N.° 29733, Ley de Protección de Datos Personales, y su reglamento.</p>

          <h2>1. Responsable</h2>
          <p>El equipo de ¿Qué sale?, proyecto académico del curso Desarrollo Web Integrado de la Universidad Tecnológica del Perú. Contacto: <a [href]="'mailto:' + correo">{{ correo }}</a>.</p>

          <h2>2. Qué datos guardamos</h2>
          <ul>
            <li><strong>Cuenta:</strong> correo institucional, nombre, universidad y contraseña cifrada (nunca la guardamos en texto plano).</li>
            <li><strong>Perfil:</strong> fotos, carrera, ciclo, sede, fecha de nacimiento, género, preferencia, intereses, habilidades y descripción.</li>
            <li><strong>Actividad:</strong> conexiones, mensajes, notas de voz, fotos del chat, reacciones, comunidades, meetups, momentos, publicaciones del mercado, confesiones, reseñas, material académico, bloqueos, reportes y visitas a perfiles.</li>
            <li><strong>Pagos:</strong> monto, plan y fecha de cada pago. Los datos de la tarjeta los maneja Culqi; nosotros no los vemos.</li>
            <li><strong>Uso:</strong> eventos anónimos de qué funciones se usan, con PostHog, sin grabar la pantalla ni capturar lo que escribes.</li>
          </ul>

          <h2>3. Para qué los usamos</h2>
          <ul>
            <li>Verificar que eres estudiante y mantener tu cuenta.</li>
            <li>Mostrar tu perfil y sugerirte personas afines.</li>
            <li>Entregar mensajes, llamadas y avisos en tiempo real.</li>
            <li>Moderar contenido y proteger a la comunidad.</li>
            <li>Cobrar Premium y saber qué funciones mejorar.</li>
          </ul>
          <p>No vendemos tus datos ni los usamos para publicidad.</p>

          <h2>4. Quién los ve</h2>
          <p>Tu perfil lo ven otros estudiantes según la privacidad que elijas. Tus mensajes solo los ven tú y la otra persona. Las confesiones y reseñas no muestran tu nombre a otros estudiantes; solo los administradores pueden ver quién publicó, para moderar.</p>

          <h2>5. Proveedores y transferencia internacional</h2>
          <p>Usamos servidores de Contabo (Estados Unidos), DNS de Cloudflare, Culqi para pagos, PostHog para métricas de uso y un proveedor de correo para enviarte códigos. Algunos están fuera del Perú; al aceptar esta política consientes esa transferencia, que se hace solo para que la plataforma funcione.</p>

          <h2>6. Cuánto tiempo los guardamos</h2>
          <ul>
            <li>Mientras tengas tu cuenta.</li>
            <li>Los momentos, 24 horas. Las fotos de una sola vista, hasta que se abren.</li>
            <li>Los registros de pago se conservan aunque elimines tu cuenta, por obligaciones contables.</li>
            <li>Las copias de respaldo se renuevan con el tiempo; lo borrado puede quedar en ellas unos días más hasta que se reemplazan.</li>
          </ul>

          <h2>7. Eliminar tu cuenta</h2>
          <p>Desde Mi perfil puedes eliminar tu cuenta. Se desactiva al instante, tu perfil deja de verse y todo se borra a los 30 días, o de inmediato si confirmas con el código que te enviamos. Se borran tus fotos, perfil, mensajes y chats, conexiones, bloqueos, momentos, juegos, publicaciones del mercado, confesiones, reseñas, material, reportes, visitas, participaciones y las comunidades y meetups que creaste. Tu registro queda como «Usuario eliminado», sin tu nombre ni tu correo, y tu correo queda libre para volver a registrarte.</p>

          <h2>8. Tus derechos</h2>
          <p>Puedes pedir acceso, rectificación, cancelación u oposición sobre tus datos (derechos ARCO). La mayoría puedes ejercerlos tú mismo desde la aplicación; para lo demás, escríbenos y te respondemos dentro de los plazos de ley. Si no estás conforme, puedes acudir a la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.</p>

          <h2>9. Seguridad</h2>
          <p>Usamos conexiones cifradas (HTTPS), contraseñas cifradas, sesiones que vencen y verificación de correo. Ningún sistema es infalible: si detectamos un problema que afecte tus datos, te avisaremos.</p>

          <h2>10. Edad</h2>
          <p>La plataforma es solo para mayores de 18 años. Si detectamos una cuenta de un menor, la eliminamos.</p>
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
  `,
})
export class Legal {
  private readonly ruta = inject(ActivatedRoute);
  private readonly datos = toSignal(this.ruta.data.pipe(map((d) => d['tipo'] as string)), { initialValue: 'terminos' });
  protected readonly tipo = computed(() => (this.datos() === 'privacidad' ? 'privacidad' : 'terminos'));
  protected readonly version = VERSION_TERMINOS;
  protected readonly correo = CORREO_CONTACTO;
}
