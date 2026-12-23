import { DOCUMENT, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/** Añade la clase `is-visible` cuando el elemento entra en pantalla (una sola vez). */
@Directive({ selector: '[appReveal]', host: { class: 'reveal-on-scroll' } })
export class Reveal implements OnDestroy {
  private readonly observer?: IntersectionObserver;

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const win = inject(DOCUMENT).defaultView;
    if (!win || !('IntersectionObserver' in win)) {
      el.classList.add('is-visible');
      return;
    }
    this.observer = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        el.classList.add('is-visible');
        this.observer?.disconnect();
      }
    }, { threshold: 0.18 });
    this.observer.observe(el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
