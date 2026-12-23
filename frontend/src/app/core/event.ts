export interface Venue {
  type: 'ceremony' | 'celebration';
  title: string;
  name: string;
  time: string | null;
  maps_query: string;
}

export interface WeddingEvent {
  couple: { initials: string; names: string };
  date: string;
  date_label: string;
  rsvp_open: boolean;
  venues: Venue[];
}

/** Datos por defecto (los mismos que sirve la API Laravel en GET /api/event). */
export const DEFAULT_EVENT: WeddingEvent = {
  couple: { initials: 'Á & C', names: 'Álvaro & Carmen María' },
  date: '2028-10-14T12:00:00+02:00',
  date_label: '14 de octubre de 2028',
  rsvp_open: true,
  venues: [
    { type: 'ceremony', title: 'Ceremonia', name: 'Iglesia San Martín Obispo', time: null, maps_query: 'Iglesia San Martín Obispo' },
    { type: 'celebration', title: 'Celebración', name: 'Restaurante Rosarito', time: null, maps_query: 'Restaurante Rosarito' },
  ],
};

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
