import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';

@Component({
  selector: 'app-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (parts(); as p) {
      <ul class="countdown" aria-label="Cuenta atrás">
        <li><strong>{{ p.days }}</strong><span>{{ p.days === 1 ? 'día' : 'días' }}</span></li>
        <li><strong>{{ p.hours }}</strong><span>horas</span></li>
        <li><strong>{{ p.minutes }}</strong><span>min</span></li>
        <li><strong>{{ p.seconds }}</strong><span>seg</span></li>
      </ul>
    } @else {
      <p class="countdown-done">¡Hoy es el gran día!</p>
    }
  `,
})
export class Countdown {
  readonly target = input.required<string>();

  private readonly now = signal(Date.now());

  readonly parts = computed(() => {
    const diff = new Date(this.target()).getTime() - this.now();
    if (diff <= 0) return null;
    const s = Math.floor(diff / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      days: Math.floor(s / 86400),
      hours: pad(Math.floor((s % 86400) / 3600)),
      minutes: pad(Math.floor((s % 3600) / 60)),
      seconds: pad(s % 60),
    };
  });

  constructor() {
    const id = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
