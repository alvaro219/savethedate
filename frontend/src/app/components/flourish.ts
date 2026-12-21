import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Adornos SVG en azul empolvado, inspirados en el marco de la invitación. */
@Component({
  selector: 'app-flourish',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class]': '"flourish flourish--" + kind()' },
  template: `
    @if (kind() === 'corner') {
      <svg viewBox="0 0 140 140" fill="none" stroke="currentColor" stroke-linecap="round">
        <path d="M10 134 V52 C10 26 26 10 52 10 H134" stroke-width="1.6" />
        <path d="M20 134 V58 C20 36 36 20 58 20 H134" stroke-width=".8" opacity=".7" />
        <path d="M52 10 C52 30 40 40 28 36 C18 33 18 21 27 21 C30.5 21 32.5 23 33 25.3" stroke-width="1.4" />
        <path d="M10 52 C28 52 35.4 37 33 25.3" stroke-width="1.1" opacity=".8" />
        <g fill="currentColor" stroke="none" opacity=".85">
          <ellipse cx="74" cy="14" rx="7" ry="2.4" transform="rotate(-18 74 14)" />
          <ellipse cx="90" cy="16" rx="6" ry="2.1" transform="rotate(16 90 16)" />
          <ellipse cx="14" cy="74" rx="2.4" ry="7" transform="rotate(-18 14 74)" />
          <ellipse cx="16" cy="90" rx="2.1" ry="6" transform="rotate(16 16 90)" />
          <circle cx="40" cy="40" r="2.2" />
        </g>
      </svg>
    } @else {
      <svg viewBox="0 0 220 24" fill="none" stroke="currentColor" stroke-linecap="round">
        <path d="M6 12 H86" stroke-width=".9" />
        <path d="M134 12 H214" stroke-width=".9" />
        <path d="M86 12 C96 2 104 2 110 12 C116 2 124 2 134 12" stroke-width="1.3" />
        <path d="M86 12 C96 22 104 22 110 12 C116 22 124 22 134 12" stroke-width="1.3" />
        <g fill="currentColor" stroke="none">
          <circle cx="110" cy="12" r="2.4" />
          <ellipse cx="70" cy="9" rx="5" ry="1.8" transform="rotate(-20 70 9)" />
          <ellipse cx="150" cy="9" rx="5" ry="1.8" transform="rotate(20 150 9)" />
        </g>
      </svg>
    }
  `,
})
export class Flourish {
  readonly kind = input<'corner' | 'divider'>('divider');
}
