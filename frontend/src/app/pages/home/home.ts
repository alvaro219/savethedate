import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Countdown } from '../../components/countdown';
import { Flourish } from '../../components/flourish';
import { RsvpForm } from '../../components/rsvp-form';
import { downloadIcs, googleCalendarUrl } from '../../core/calendar';
import { mapsUrl } from '../../core/event';
import { WeddingService } from '../../core/wedding.service';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Countdown, Flourish, RsvpForm],
  templateUrl: './home.html',
})
export class Home {
  private readonly wedding = inject(WeddingService);

  readonly event = this.wedding.event;
  readonly googleUrl = computed(() => googleCalendarUrl(this.event()));
  readonly shortDate = computed(() => {
    const [y, m, d] = this.event().date.slice(0, 10).split('-');
    return `${d} · ${m} · ${y}`;
  });
  readonly mapsUrl = mapsUrl;

  constructor() {
    this.wedding.loadEvent();
  }

  addToCalendar(): void {
    downloadIcs(this.event());
  }
}
