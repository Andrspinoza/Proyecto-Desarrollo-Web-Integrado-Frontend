export interface Sede {
  nombre: string;
  distrito: string;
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
      { nombre: 'Lima Centro', distrito: 'Lima', espacios: ['Torre Arequipa', 'Casona', 'Torre Petit Thouars', 'Torre Pacífico'] },
      { nombre: 'Lima Norte', distrito: '', espacios: [] },
      { nombre: 'Lima Sur', distrito: '', espacios: [] },
      { nombre: 'Ate', distrito: 'Ate', espacios: [] },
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
    return { name: espacio, address: `${l.sigla} · Sede ${l.sede.nombre}`, district: distrito };
  }
  const distrito = l.distrito.trim();
  if (!distrito) return null;
  return { name: espacio, address: l.direccion.trim() || espacio, district: distrito };
}

export const AYUDA_TIPO = {
  SOCIAL: 'Para conocerse o pasarla bien: un café, un partido, una salida.',
  ACADEMIC: 'Para estudiar juntos: repasar un curso, hacer un trabajo o prepararse para un examen.',
};
