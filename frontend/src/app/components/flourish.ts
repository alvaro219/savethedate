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
        <path d="M52 10 C52 30 45 41 34 40.5 C25 40 17 31 23 23 C31 17 40 25 40.5 34 C41 45 30 52 10 52" stroke-width="1.3" />
        <!-- ramitas con hojas: la de la izquierda es el espejo (x<->y) de la de arriba -->
        <g>
          <path d="M62 10 C72 15 86 16 100 14" stroke-width=".9" />
          <g fill="currentColor" stroke="none" opacity=".85">
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(73.4 13.7) rotate(28)" />
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(85.3 14.8) rotate(-20) scale(.9)" />
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(99.5 14.1) rotate(-6)" />
          </g>
        </g>
        <g transform="matrix(0 1 1 0 0 0)">
          <path d="M62 10 C72 15 86 16 100 14" stroke-width=".9" />
          <g fill="currentColor" stroke="none" opacity=".85">
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(73.4 13.7) rotate(28)" />
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(85.3 14.8) rotate(-20) scale(.9)" />
            <path d="M0 0 C2.6 -2.7 6.4 -2.7 9 0 C6.4 2.7 2.6 2.7 0 0" transform="translate(99.5 14.1) rotate(-6)" />
          </g>
        </g>
        <circle cx="47" cy="47" r="2.2" fill="currentColor" stroke="none" opacity=".85" />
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
