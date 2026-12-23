import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Countdown } from '../../components/countdown';
import { Envelope } from '../../components/envelope';
import { Flourish } from '../../components/flourish';
import { Reveal } from '../../components/reveal';
import { RsvpForm } from '../../components/rsvp-form';
import { WeddingCalendar } from '../../components/wedding-calendar';
import { mapsUrl } from '../../core/event';
import { WeddingService } from '../../core/wedding.service';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Countdown, Envelope, Flourish, Reveal, RsvpForm, WeddingCalendar],
  templateUrl: './home.html',
})
export class Home {
  private readonly wedding = inject(WeddingService);

  readonly event = this.wedding.event;
  /** El sobre se ha abierto (o ya se abrió en esta sesión). */
  readonly opened = signal(false);
  readonly mapsUrl = mapsUrl;

  constructor() {
    this.wedding.loadEvent();
  }
}
