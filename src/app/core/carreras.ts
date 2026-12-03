const UTP = [
  'Administración de Empresas', 'Administración de Negocios Internacionales', 'Administración Hotelera y Turismo',
  'Administración y Marketing', 'Arquitectura', 'Ciencias de la Comunicación', 'Comunicación y Publicidad', 'Contabilidad',
  'Derecho', 'Diseño Digital Publicitario', 'Diseño Profesional de Interiores', 'Economía', 'Educación Inicial',
  'Educación Primaria', 'Enfermería', 'Farmacia y Bioquímica', 'Ingeniería Aeronáutica', 'Ingeniería Ambiental',
  'Ingeniería Automotriz', 'Ingeniería Biomédica', 'Ingeniería Civil', 'Ingeniería de Ciberseguridad',
  'Ingeniería de Diseño Gráfico', 'Ingeniería de Minas', 'Ingeniería de Redes y Comunicaciones',
  'Ingeniería de Seguridad Industrial y Minera', 'Ingeniería de Sistemas e Informática', 'Ingeniería de Software',
  'Ingeniería de Telecomunicaciones', 'Ingeniería Eléctrica y de Potencia', 'Ingeniería Electrónica',
  'Ingeniería Empresarial', 'Ingeniería en Seguridad Laboral y Ambiental', 'Ingeniería Industrial', 'Ingeniería Mecánica',
  'Ingeniería Mecatrónica', 'Medicina Humana', 'Medicina Veterinaria', 'Nutrición y Dietética', 'Obstetricia', 'Odontología',
  'Psicología', 'Tecnología Médica en Laboratorio Clínico y Anatomía Patológica',
  'Tecnología Médica en Terapia Física y Rehabilitación',
];

const PUCP = [
  'Antropología', 'Arqueología', 'Arquitectura', 'Ciencia Política y Gobierno', 'Comunicación Audiovisual',
  'Comunicación para el Desarrollo', 'Contabilidad', 'Danza', 'Derecho', 'Diseño Gráfico', 'Diseño Industrial', 'Economía',
  'Educación Inicial', 'Educación Primaria', 'Educación Secundaria', 'Filosofía', 'Finanzas', 'Física', 'Gastronomía',
  'Geografía y Medio Ambiente', 'Gestión', 'Historia', 'Hotelería', 'Humanidades', 'Ingeniería Ambiental y Sostenible',
  'Ingeniería Civil', 'Ingeniería de las Telecomunicaciones', 'Ingeniería de Minas', 'Ingeniería Electrónica',
  'Ingeniería Geológica', 'Ingeniería Industrial', 'Ingeniería Informática', 'Ingeniería Mecánica', 'Ingeniería Mecatrónica',
  'Ingeniería Química', 'Lingüística y Literatura', 'Matemáticas', 'Música', 'Periodismo', 'Psicología', 'Publicidad',
  'Química', 'Relaciones Internacionales', 'Sociología', 'Teatro', 'Turismo',
];

export const CARRERAS_GENERALES = [
  'Administración', 'Administración de Negocios Internacionales', 'Administración y Marketing', 'Agronomía', 'Antropología',
  'Arqueología', 'Arquitectura', 'Arte', 'Biología', 'Ciencia de la Computación', 'Ciencia de Datos', 'Ciencia Política',
  'Ciencias de la Comunicación', 'Comunicación Audiovisual', 'Contabilidad', 'Derecho', 'Diseño Gráfico',
  'Diseño de Interiores', 'Economía', 'Educación Física', 'Educación Inicial', 'Educación Primaria', 'Educación Secundaria',
  'Enfermería', 'Estadística', 'Farmacia y Bioquímica', 'Filosofía', 'Finanzas', 'Física', 'Gastronomía', 'Geografía',
  'Historia', 'Hotelería y Turismo', 'Ingeniería Agroindustrial', 'Ingeniería Ambiental', 'Ingeniería Biomédica',
  'Ingeniería Civil', 'Ingeniería de Ciberseguridad', 'Ingeniería de Inteligencia Artificial', 'Ingeniería de Minas',
  'Ingeniería de Sistemas', 'Ingeniería de Software', 'Ingeniería de Telecomunicaciones', 'Ingeniería Eléctrica',
  'Ingeniería Electrónica', 'Ingeniería Empresarial', 'Ingeniería Geológica', 'Ingeniería Industrial', 'Ingeniería Mecánica',
  'Ingeniería Mecatrónica', 'Ingeniería Metalúrgica', 'Ingeniería Pesquera', 'Ingeniería Química', 'Ingeniería Sanitaria',
  'Ingeniería Textil', 'Literatura', 'Marketing', 'Matemática', 'Medicina Humana', 'Medicina Veterinaria', 'Música',
  'Negocios Internacionales', 'Nutrición', 'Obstetricia', 'Odontología', 'Periodismo', 'Psicología', 'Publicidad', 'Química',
  'Relaciones Internacionales', 'Sociología', 'Tecnología Médica', 'Trabajo Social', 'Urbanismo',
];

const POR_DOMINIO: Record<string, string[]> = {
  'utp.edu.pe': UTP,
  'pucp.edu.pe': PUCP,
};

export function carrerasDe(dominio: string | null | undefined): string[] {
  const lista = (dominio && POR_DOMINIO[dominio.toLowerCase()]) || CARRERAS_GENERALES;
  return [...lista].sort((a, b) => a.localeCompare(b, 'es'));
}

export function carreraValida(carrera: string, permitidas: string[]): boolean {
  return permitidas.length === 0 ? carrera.trim().length > 0 : permitidas.includes(carrera);
}
