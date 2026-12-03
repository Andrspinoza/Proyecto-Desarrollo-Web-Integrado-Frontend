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
