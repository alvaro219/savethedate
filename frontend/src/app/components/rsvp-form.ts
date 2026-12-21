import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Attending, RsvpError, WeddingService } from '../core/wedding.service';

@Component({
  selector: 'app-rsvp-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './rsvp-form.html',
})
export class RsvpForm {
  private readonly wedding = inject(WeddingService);

  readonly options: { value: Attending; label: string }[] = [
    { value: 'yes', label: '¡Allí estaré!' },
    { value: 'maybe', label: 'Aún no lo sé' },
    { value: 'no', label: 'No podré ir' },
  ];

  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.email, Validators.maxLength(160)]],
    attending: ['yes' as Attending, Validators.required],
    guests: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
    message: ['', Validators.maxLength(1000)],
    website: [''],
  });

  readonly status = signal<'idle' | 'sending' | 'sent'>('idle');
  readonly error = signal<string | null>(null);
  readonly serverErrors = signal<Partial<Record<string, string>>>({});
  readonly sentAttending = signal<Attending>('yes');

  invalid(field: 'name' | 'email' | 'guests' | 'message'): boolean {
    const c = this.form.controls[field];
    return (c.invalid && (c.touched || c.dirty)) || !!this.serverErrors()[field];
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.status.set('sending');
    this.error.set(null);
    this.serverErrors.set({});
    try {
      await this.wedding.sendRsvp({
        name: v.name.trim(),
        email: v.email.trim() || null,
        attending: v.attending,
        guests: v.guests,
        message: v.message.trim() || null,
        website: v.website,
      });
      this.sentAttending.set(v.attending);
      this.status.set('sent');
    } catch (e) {
      this.status.set('idle');
      if (e instanceof RsvpError) {
        this.error.set(e.message);
        this.serverErrors.set(e.fields);
      } else {
        this.error.set('Algo ha fallado. Inténtalo de nuevo.');
      }
    }
  }

  reset(): void {
    this.form.reset();
    this.status.set('idle');
  }
}
