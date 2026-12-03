export interface Sede {
  nombre: string;
  distrito: string;
  direccion: string;
  espacios: string[];
}

export interface Campus {
  sigla: string;
  sedes: Sede[];
}

export const ESPACIOS_COMUNES = ['Cafetería', 'Biblioteca'];

const CAMPUS: Record<string, Campus> = {
  'utp.edu.pe': {
    sigla: 'UTP',
    sedes: [
      { nombre: 'Lima Centro', distrito: 'Cercado de Lima', direccion: '', espacios: ['Torre Arequipa', 'Casona', 'Torre Petit Thouars', 'Torre Pacífico'] },
      { nombre: 'Lima Norte', distrito: 'Los Olivos', direccion: 'Av. Alfredo Mendiola 6377', espacios: [] },
      { nombre: 'Lima Sur', distrito: 'Villa El Salvador', direccion: 'Panamericana Sur km 16', espacios: [] },
      { nombre: 'Lima Este - Ate', distrito: 'Ate', direccion: 'Carretera Central km 11.6', espacios: [] },
      { nombre: 'Lima Este - San Juan de Lurigancho', distrito: 'San Juan de Lurigancho', direccion: 'Av. El Sol 235', espacios: [] },
      { nombre: 'Arequipa', distrito: '', direccion: '', espacios: [] },
      { nombre: 'Chiclayo', distrito: '', direccion: '', espacios: [] },
      { nombre: 'Chimbote', distrito: 'Nuevo Chimbote', direccion: 'Panamericana Norte km 424', espacios: [] },
      { nombre: 'Huancayo', distrito: 'El Tambo', direccion: 'Av. Circunvalación 449', espacios: [] },
      { nombre: 'Ica', distrito: 'Ica', direccion: 'Av. Ayabaca s/n', espacios: [] },
      { nombre: 'Piura', distrito: '', direccion: '', espacios: [] },
      { nombre: 'Trujillo', distrito: 'Trujillo', direccion: 'Av. Nicolás de Piérola 1221', espacios: [] },
    ],
  },
  'upc.edu.pe': {
    sigla: 'UPC',
    sedes: [
      { nombre: 'Monterrico', distrito: 'Santiago de Surco', direccion: 'Prolongación Primavera 2390', espacios: [] },
      { nombre: 'San Isidro', distrito: 'San Isidro', direccion: 'Av. Salaverry 2255', espacios: [] },
      { nombre: 'San Miguel', distrito: 'San Miguel', direccion: 'Av. La Marina 2810', espacios: [] },
      { nombre: 'Villa', distrito: 'Chorrillos', direccion: 'Av. Alameda San Marcos 11', espacios: [] },
    ],
  },
  'utec.edu.pe': {
    sigla: 'UTEC',
    sedes: [
      { nombre: 'Barranco', distrito: 'Barranco', direccion: '', espacios: [] },
    ],
  },
  'aloe.ulima.edu.pe': {
    sigla: 'Ulima',
    sedes: [
      { nombre: 'Campus Monterrico', distrito: 'Santiago de Surco', direccion: '', espacios: [] },
    ],
  },
  'usil.pe': {
    sigla: 'USIL',
    sedes: [
      { nombre: 'La Molina', distrito: 'La Molina', direccion: 'Av. La Fontana 550', espacios: [] },
      { nombre: 'Pachacámac', distrito: 'Pachacámac', direccion: '', espacios: [] },
    ],
  },
  'upn.edu.pe': {
    sigla: 'UPN',
    sedes: [
      { nombre: 'Breña', distrito: 'Breña', direccion: '', espacios: [] },
      { nombre: 'Chorrillos', distrito: 'Chorrillos', direccion: 'Av. Guardia Peruana 890', espacios: [] },
      { nombre: 'Comas', distrito: 'Comas', direccion: '', espacios: [] },
      { nombre: 'Los Olivos', distrito: 'Los Olivos', direccion: 'Av. Alfredo Mendiola 6062', espacios: [] },
      { nombre: 'San Juan de Lurigancho', distrito: 'San Juan de Lurigancho', direccion: 'Av. El Sol 461', espacios: [] },
    ],
  },
  'pucp.edu.pe': {
    sigla: 'PUCP',
    sedes: [
      { nombre: 'Campus San Miguel', distrito: 'San Miguel', direccion: 'Av. Universitaria 1801', espacios: [] },
    ],
  },
  'ucvvirtual.edu.pe': {
    sigla: 'UCV',
    sedes: [
      { nombre: 'Lima Norte', distrito: 'Los Olivos', direccion: '', espacios: [] },
      { nombre: 'Lima Este - San Juan de Lurigancho', distrito: 'San Juan de Lurigancho', direccion: '', espacios: [] },
      { nombre: 'Ate', distrito: 'Ate', direccion: '', espacios: [] },
      { nombre: 'Callao', distrito: 'Callao', direccion: '', espacios: [] },
    ],
  },
  'unmsm.edu.pe': {
    sigla: 'UNMSM',
    sedes: [
      { nombre: 'Ciudad Universitaria', distrito: 'Cercado de Lima', direccion: '', espacios: [] },
    ],
  },
  'uwiener.edu.pe': {
    sigla: 'Wiener',
    sedes: [
      { nombre: 'Lima', distrito: 'Cercado de Lima', direccion: '', espacios: [] },
    ],
  },
  'unitru.edu.pe': {
    sigla: 'UNT',
    sedes: [
      { nombre: 'Ciudad Universitaria', distrito: 'Trujillo', direccion: '', espacios: [] },
    ],
  },
  'uni.pe': {
    sigla: 'UNI',
    sedes: [
      { nombre: 'Campus Rímac', distrito: 'Rímac', direccion: 'Av. Túpac Amaru 210', espacios: [] },
    ],
  },
};

export function campusDe(dominio: string | null | undefined): Campus | null {
  if (!dominio) return null;
  return CAMPUS[dominio.toLowerCase()] ?? null;
}

export function espaciosDe(sede: Sede | null): string[] {
  return [...(sede?.espacios ?? []), ...ESPACIOS_COMUNES];
}

export interface LugarElegido {
  enCampus: boolean;
  sigla: string;
  sede: Sede | null;
  espacio: string;
  distrito: string;
  direccion: string;
}

export function lugarDelPlan(l: LugarElegido): { name: string; address: string; district: string } | null {
  const espacio = l.espacio.trim();
  if (!espacio) return null;
  if (l.enCampus) {
    if (l.sede === null) return null;
    const distrito = (l.sede.distrito || l.distrito).trim();
    if (!distrito) return null;
    const sede = `${l.sigla} · Sede ${l.sede.nombre}`;
    return { name: espacio, address: l.sede.direccion ? `${sede} · ${l.sede.direccion}` : sede, district: distrito };
  }
  const distrito = l.distrito.trim();
  if (!distrito) return null;
  return { name: espacio, address: l.direccion.trim() || espacio, district: distrito };
}

export const AYUDA_TIPO = {
  SOCIAL: 'Para conocerse o pasarla bien: un café, un partido, una salida.',
  ACADEMIC: 'Para estudiar juntos: repasar un curso, hacer un trabajo o prepararse para un examen.',
};
