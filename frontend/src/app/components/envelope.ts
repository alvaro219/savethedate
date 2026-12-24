import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DOCUMENT, ElementRef, OnDestroy, inject, input, output, signal, viewChild,
} from '@angular/core';

const SEEN_KEY = 'std-envelope-opened';
/** Proporción de la acuarela de dentro (ancho / alto). */
const PHOTO_RATIO = 949 / 1658;

/** Contorno del lacre: redondo, con el borde apenas irregular como la cera real (viewBox 0 0 100 100). */
const WAX = 'M95.2 50.0L95.2 51.6L95.1 53.2L94.8 54.7L94.5 56.2L94.1 57.8L93.7 59.3L93.3 60.8L92.8 62.3L92.4 63.8L91.9 65.3L91.4 66.7L90.8 68.2L90.1 69.6L89.4 70.9L88.5 72.2L87.6 73.5L86.6 74.7L85.7 75.9L84.7 77.1L83.8 78.4L82.9 79.6L82.0 80.9L81.0 82.1L80.0 83.3L78.9 84.4L77.7 85.4L76.4 86.3L75.0 87.1L73.5 87.7L72.1 88.2L70.5 88.6L69.0 89.0L67.5 89.4L66.1 89.8L64.6 90.2L63.2 90.6L61.8 91.0L60.3 91.5L58.9 91.9L57.4 92.2L56.0 92.5L54.5 92.6L53.0 92.8L51.5 92.8L50.0 92.9L48.5 92.9L47.0 92.9L45.5 93.0L43.9 93.1L42.4 93.1L40.8 93.1L39.3 93.1L37.7 92.9L36.2 92.5L34.7 92.0L33.3 91.4L31.9 90.6L30.6 89.8L29.3 88.9L28.0 88.0L26.8 87.1L25.5 86.3L24.2 85.5L22.9 84.6L21.6 83.8L20.3 83.0L19.1 82.0L17.8 81.1L16.7 80.0L15.6 78.9L14.6 77.6L13.7 76.4L12.8 75.1L12.0 73.8L11.1 72.5L10.3 71.1L9.5 69.8L8.7 68.4L8.0 67.0L7.4 65.5L7.0 64.0L6.7 62.4L6.5 60.9L6.4 59.3L6.5 57.7L6.7 56.1L6.8 54.5L7.0 53.0L7.2 51.5L7.2 50.0L7.3 48.5L7.3 47.0L7.3 45.5L7.3 44.0L7.4 42.5L7.6 41.0L7.9 39.5L8.3 38.0L8.7 36.6L9.3 35.2L9.8 33.8L10.4 32.4L11.0 31.0L11.7 29.6L12.3 28.2L13.0 26.9L13.7 25.5L14.5 24.2L15.4 23.0L16.4 21.8L17.5 20.7L18.6 19.7L19.9 18.8L21.1 17.9L22.3 17.0L23.5 16.1L24.6 15.1L25.8 14.1L26.9 13.1L28.1 12.0L29.2 10.9L30.5 9.9L31.7 9.0L33.1 8.2L34.5 7.5L36.0 6.9L37.5 6.4L39.0 6.1L40.6 5.8L42.2 5.5L43.7 5.3L45.3 5.1L46.9 5.0L48.4 4.9L50.0 4.9L51.6 5.0L53.1 5.2L54.7 5.5L56.2 5.9L57.7 6.5L59.1 7.1L60.6 7.7L62.0 8.3L63.4 8.8L64.8 9.3L66.2 9.8L67.7 10.3L69.2 10.7L70.6 11.2L72.0 11.8L73.4 12.5L74.7 13.3L76.0 14.3L77.1 15.3L78.2 16.4L79.2 17.6L80.2 18.7L81.1 19.9L82.1 21.1L83.0 22.3L84.0 23.5L84.9 24.7L85.8 25.9L86.6 27.1L87.3 28.5L88.0 29.8L88.6 31.2L89.1 32.6L89.6 34.0L90.1 35.4L90.7 36.8L91.2 38.2L91.9 39.6L92.5 41.0L93.2 42.4L93.8 43.8L94.4 45.3L94.8 46.9L95.1 48.4Z';

type Stage = 'closed' | 'opening' | 'expanding' | 'leaving' | 'gone';
type Rect = { left: number; top: number; width: number; height: number };

/**
 * Sobre cerrado a pantalla completa. Al tocar el sello: la solapa se levanta con el sello pegado,
 * sale la foto (la acuarela de la pedida), se coloca en el centro en vertical y entera, se queda
 * un momento a la vista y después crece hasta ocupar la pantalla y se desvanece dejando ver la web.
 * Solo se muestra una vez por sesión del navegador.
 */
@Component({
  selector: 'app-envelope',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"envelope-overlay is-" + stage()',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Invitación cerrada',
    '(document:keydown.escape)': 'open()',
  },
  styleUrl: './envelope.scss',
  template: `
    @if (stage() !== 'gone') {
      <!-- papel pintado floral (ruta relativa para que funcione con el base-href) -->
      <span class="wallpaper" aria-hidden="true" style="background-image: url(img/estampado.svg)"></span>

      <div class="stage">
        <button type="button" class="envelope" (click)="open()" [disabled]="stage() !== 'closed'" [attr.aria-label]="'Abrir la invitación de ' + names()">
          <!-- sombra en el «suelo» -->
          <span class="ground" aria-hidden="true"></span>

          <!-- interior del sobre, forrado -->
          <span class="back" aria-hidden="true"></span>

          <span #letter class="letter" aria-hidden="true">
            <ng-container *ngTemplateOutlet="letterContent" />
          </span>

          <!-- solapas laterales e inferior (cada grupo proyecta su sombra sobre lo de debajo) -->
          <span class="pockets pockets--sides" aria-hidden="true">
            <span class="pocket pocket--l"></span>
            <span class="pocket pocket--r"></span>
          </span>
          <span class="pockets pockets--bottom" aria-hidden="true">
            <span class="pocket pocket--b"></span>
          </span>

          <!-- sombra que proyecta la solapa al levantarse -->
          <span class="flap-shade" aria-hidden="true"></span>

          <span class="flap" aria-hidden="true">
            <span class="flap__face flap__face--front"><span class="flap__paper"></span></span>
            <span class="flap__face flap__face--back"><span class="flap__paper"></span></span>
            <!-- el sello va pegado a la punta de la solapa y se levanta con ella -->
            <span class="seal"><ng-container *ngTemplateOutlet="sealArt" /></span>
          </span>
        </button>

        <p class="cta caps" aria-hidden="true">Toca el sello para abrir</p>
      </div>

      @if (sheet(); as r) {
        <div class="sheet" [class.is-center]="phase() === 'center'" [class.is-full]="phase() === 'full'" aria-hidden="true"
             [style.left.px]="r.left" [style.top.px]="r.top" [style.width.px]="r.width" [style.height.px]="r.height">
          <div class="sheet__content"><ng-container *ngTemplateOutlet="letterContent" /></div>
        </div>
      }
    }

    <!-- lo que hay dentro: la acuarela de la pedida, impresa como una foto con borde blanco -->
    <ng-template #letterContent>
      <span class="photo">
        <img src="img/pedida.webp" alt="" width="949" height="1658" decoding="async" />
      </span>
    </ng-template>

    <ng-template #sealArt>
      <svg viewBox="0 0 100 100">
        <defs>
          <!-- lacre dorado: brillo arriba a la izquierda, sombra abajo a la derecha -->
          <radialGradient id="gold-wax" cx="36%" cy="30%" r="80%">
            <stop offset="0" stop-color="#fff0b8" />
            <stop offset=".25" stop-color="#f1cd6c" />
            <stop offset=".6" stop-color="#d5a43c" />
            <stop offset=".88" stop-color="#a97a22" />
            <stop offset="1" stop-color="#8a6116" />
          </radialGradient>
          <!-- reborde elevado alrededor de la impresión -->
          <linearGradient id="gold-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fbe39a" />
            <stop offset=".5" stop-color="#e2b551" />
            <stop offset="1" stop-color="#9c6f1d" />
          </linearGradient>
          <!-- centro hundido: al revés que el reborde -->
          <linearGradient id="gold-press" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#c89634" />
            <stop offset=".55" stop-color="#e4bb5c" />
            <stop offset="1" stop-color="#f3d488" />
          </linearGradient>
        </defs>
        <path class="wax" [attr.d]="wax" fill="url(#gold-wax)" />
        <circle cx="50" cy="50" r="34.5" fill="url(#gold-rim)" />
        <circle cx="50" cy="50" r="30.5" fill="url(#gold-press)" />
        <circle class="groove groove--light" cx="50.4" cy="50.5" r="27.3" />
        <circle class="groove" cx="50" cy="50" r="27.3" />
        <circle class="groove groove--thin" cx="50" cy="50" r="25.6" />
        <g class="mono mono--light" transform="translate(.5 .7)">
          <text x="41.5" y="55">A</text><text x="58" y="66">C</text>
        </g>
        <g class="mono">
          <text x="41.5" y="55">A</text><text x="58" y="66">C</text>
        </g>
      </svg>
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class Envelope implements OnDestroy {
  private readonly doc = inject(DOCUMENT);
  private readonly letter = viewChild<ElementRef<HTMLElement>>('letter');

  readonly names = input.required<string>();
  readonly opened = output<void>();

  readonly wax = WAX;
  readonly stage = signal<Stage>(this.alreadySeen() ? 'gone' : 'closed');
  /** Hoja que sustituye a la carta al salir: primero en su sitio, luego al centro, luego a pantalla completa. */
  readonly sheet = signal<Rect | null>(null);
  readonly phase = signal<'start' | 'center' | 'full'>('start');
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    if (this.stage() === 'gone') queueMicrotask(() => this.opened.emit());
    else this.doc.body.style.overflow = 'hidden';
  }

  open(): void {
    if (this.stage() !== 'closed') return;
    const reduced = this.doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* modo privado */ }
    this.stage.set('opening');
    if (reduced) {
      this.at(50, () => this.leave());
      this.at(500, () => this.finish());
      return;
    }
    // solapa 0,1–1,35 s · la foto sale 1,25–2,35 s · al centro 2,4–3,3 s · a la vista hasta 5 s
    this.at(2400, () => this.lift());
    this.at(5000, () => this.phase.set('full'));
    this.at(5950, () => this.leave());
    this.at(6850, () => this.finish());
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
    this.doc.body.style.overflow = '';
  }

  /** La foto (ya fuera del sobre) pasa a ser una hoja fija que va al centro y se pone en vertical, entera. */
  private lift(): void {
    const el = this.letter()?.nativeElement;
    const win = this.doc.defaultView;
    if (!el || !win) { this.phase.set('full'); this.stage.set('expanding'); return; }
    const r = el.getBoundingClientRect();
    this.sheet.set({ left: r.left, top: r.top, width: r.width, height: r.height });
    this.stage.set('expanding');
    const height = Math.min(win.innerHeight * 0.86, (win.innerWidth * 0.9) / PHOTO_RATIO);
    const width = height * PHOTO_RATIO;
    win.requestAnimationFrame(() => win.requestAnimationFrame(() => {
      this.sheet.set({ left: (win.innerWidth - width) / 2, top: (win.innerHeight - height) / 2, width, height });
      this.phase.set('center');
    }));
  }

  private leave(): void {
    this.stage.set('leaving');
    this.doc.body.style.overflow = '';
    this.opened.emit();
  }

  private finish(): void {
    this.stage.set('gone');
    this.doc.body.style.overflow = '';
  }

  private at(ms: number, fn: () => void): void {
    this.timers.push(setTimeout(fn, ms));
  }

  private alreadySeen(): boolean {
    try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
  }
}
