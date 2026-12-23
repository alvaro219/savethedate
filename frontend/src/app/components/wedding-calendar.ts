import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICS_URL, googleCalendarUrl, outlookCalendarUrl } from '../core/calendar';
import { WeddingEvent } from '../core/event';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Calendario del mes de la boda con el día marcado con un corazón, y botones para añadirlo. */
@Component({
  selector: 'app-wedding-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './wedding-calendar.scss',
  template: `
    <div class="scallops">
      <div class="card">
        <p class="card__title">{{ event().date_label }}</p>
        <div class="grid" role="grid" [attr.aria-label]="event().date_label">
          @for (d of weekdays; track $index) {
            <span class="wd" role="columnheader">{{ d }}</span>
          }
          @for (cell of cells(); track $index) {
            @if (cell === null) {
              <span class="day day--empty"></span>
            } @else if (cell === day()) {
              <span class="day day--wedding" role="gridcell" aria-current="date" aria-label="Día de la boda">
                <svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29 C16 29 1 19.5 1 9.5 C1 4.6 4.8 1 9.3 1 C12.2 1 14.7 2.6 16 5 C17.3 2.6 19.8 1 22.7 1 C27.2 1 31 4.6 31 9.5 C31 19.5 16 29 16 29 Z"/></svg>
                <span>{{ cell }}</span>
              </span>
            } @else {
              <span class="day" role="gridcell">{{ cell }}</span>
            }
          }
        </div>
      </div>
    </div>

    <div class="add">
      <p class="caps">Añádelo a tu calendario</p>
      <div class="add__buttons">
        <a class="btn btn--solid" [href]="icsUrl">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.9-.8-3.1-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3.1.7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.7zM14.1 5.8c.6-.8 1.1-1.8 1-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2-.5 2.7-1.3z"/></svg>
          iPhone / Apple
        </a>
        <a class="btn" [href]="googleUrl()" target="_blank" rel="noopener">Google Calendar</a>
        <a class="btn" [href]="outlookUrl()" target="_blank" rel="noopener">Outlook</a>
      </div>
    </div>
  `,
})
export class WeddingCalendar {
  readonly event = input.required<WeddingEvent>();

  readonly weekdays = WEEKDAYS;
  readonly icsUrl = ICS_URL;
  readonly googleUrl = computed(() => googleCalendarUrl(this.event()));
  readonly outlookUrl = computed(() => outlookCalendarUrl(this.event()));

  private readonly parts = computed(() => {
    const [y, m, d] = this.event().date.slice(0, 10).split('-').map(Number);
    return { y, m, d };
  });
  readonly day = computed(() => this.parts().d);

  /** Huecos (null) hasta el primer día del mes, empezando la semana en lunes. */
  readonly cells = computed<(number | null)[]>(() => {
    const { y, m } = this.parts();
    const first = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const total = new Date(y, m, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  });
}
