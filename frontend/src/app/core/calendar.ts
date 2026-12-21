import { WeddingEvent } from './event';

/** Fecha YYYYMMDD del día del evento (evento de día completo). */
function dayStamp(iso: string, addDays = 0): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + addDays));
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

function details(ev: WeddingEvent): { title: string; text: string; location: string } {
  return {
    title: `Boda ${ev.couple.names}`,
    text: 'Save the Date. La invitación formal llegará más adelante.',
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

function icsEscape(s: string): string {
  return s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
}

/** Descarga un .ics (Apple Calendar, Outlook…). */
export function downloadIcs(ev: WeddingEvent): void {
  const { title, text, location } = details(ev);
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SaveTheDate//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:save-the-date-${dayStamp(ev.date)}@savethedate`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${dayStamp(ev.date)}`,
    `DTEND;VALUE=DATE:${dayStamp(ev.date, 1)}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(text)}`,
    `LOCATION:${icsEscape(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'save-the-date.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
