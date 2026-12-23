import { WeddingEvent } from './event';

/** Archivo .ics estático (public/): en iPhone/Mac, Safari lo abre con «Añadir a Calendario». */
export const ICS_URL = 'boda-alvaro-carmen-maria.ics';

/** Fecha YYYYMMDD del día del evento (evento de día completo). */
function dayStamp(iso: string, addDays = 0): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + addDays));
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

function details(ev: WeddingEvent): { title: string; text: string; location: string } {
  return {
    title: `Boda de ${ev.couple.names}`,
    text: 'Save the Date. La invitación formal llegará más adelante. https://alvaro219.github.io/savethedate/',
    location: ev.venues.map(v => v.name).join(' · '),
  };
}

export function googleCalendarUrl(ev: WeddingEvent): string {
  const { title, text, location } = details(ev);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dayStamp(ev.date)}/${dayStamp(ev.date, 1)}`,
    details: text,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function outlookCalendarUrl(ev: WeddingEvent): string {
  const { title, text, location } = details(ev);
  const day = ev.date.slice(0, 10);
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    body: text,
    location,
    startdt: day,
    enddt: day,
    allday: 'true',
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params}`;
}
