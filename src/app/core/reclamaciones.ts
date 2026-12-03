export interface HojaReclamacion {
  fullName: string;
  documentType: 'DNI' | 'CE' | 'PASSPORT';
  documentNumber: string;
  address: string;
  phone: string;
  email: string;
  guardianName: string;
  item: 'PRODUCT' | 'SERVICE';
  monto: string;
  itemDescription: string;
  kind: 'CLAIM' | 'GRIEVANCE';
  detail: string;
  request: string;
}

export interface ReclamoApi {
  fullName: string;
  documentType: HojaReclamacion['documentType'];
  documentNumber: string;
  address: string;
  phone: string;
  email: string;
  guardianName: string | null;
  item: HojaReclamacion['item'];
  amountCents: number | null;
  itemDescription: string;
  kind: HojaReclamacion['kind'];
  detail: string;
  request: string;
}

export interface ReclamoRegistrado {
  id: number;
  code: string;
  kind: HojaReclamacion['kind'];
  createdAt: string;
  responseBusinessDays: number;
  email: string;
}

export function errorDeReclamo(h: HojaReclamacion): string | ReclamoApi {
  const t = (v: string) => v.trim();
  if (t(h.fullName).length < 3) return 'Escribe tus nombres y apellidos.';
  if (h.documentType === 'DNI' && !/^\d{8}$/.test(t(h.documentNumber))) return 'El DNI tiene 8 dígitos.';
  if (t(h.documentNumber).length < 6) return 'Escribe tu número de documento.';
  if (t(h.address).length < 5) return 'Escribe tu domicilio.';
  if (t(h.phone).length < 6) return 'Escribe tu teléfono.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t(h.email))) return 'Escribe un correo válido.';
  let amountCents: number | null = null;
  if (t(h.monto) !== '') {
    const limpio = t(h.monto).replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return 'Escribe el monto como 4.90 o déjalo vacío.';
    amountCents = Math.round(Number(limpio) * 100);
  }
  if (t(h.itemDescription).length < 3) return 'Describe el producto o servicio.';
  if (t(h.detail).length < 10) return 'Cuéntanos qué pasó (al menos 10 caracteres).';
  if (t(h.request).length < 5) return 'Escribe qué pides.';
  return {
    fullName: t(h.fullName), documentType: h.documentType, documentNumber: t(h.documentNumber), address: t(h.address),
    phone: t(h.phone), email: t(h.email), guardianName: t(h.guardianName) || null, item: h.item, amountCents,
    itemDescription: t(h.itemDescription), kind: h.kind, detail: t(h.detail), request: t(h.request),
  };
}
